using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

// The loopback listener accepts two commands. It never serves files or accepts paths or URLs.
static class Launcher {
    static readonly string Root = AppDomain.CurrentDomain.BaseDirectory;
    static readonly string GamePath = Path.Combine(Root, "Santiago.html");
    static readonly string ProfilePath = Path.GetFullPath(Path.Combine(Root, "..", "Partida"));
    static readonly string PendingBackup = GamePath + ".pendiente";
    static readonly string PreviousVersion = GamePath + ".anterior";
    static readonly string DownloadPath = GamePath + ".descarga";
    const string Ok = "{\"ok\":true}";
    const string Failure = "{\"ok\":false}";
    static string token, host;
    static DateTime deadline;
    static bool startupConfirmed, pendingFailureLogged;

    // Keep a single, bounded local record. Never write URLs, exceptions or profile data.
    static string Report(string version, UpdateIssue stage, UpdateIssue code) {
        string label = code.ToString().ToLowerInvariant();
        try {
            string path = Path.Combine(Root, "update-error.log");
            string entry = DateTime.UtcNow.ToString("o", System.Globalization.CultureInfo.InvariantCulture)
                + " version=" + version + " stage=" + stage.ToString().ToLowerInvariant() + " code=" + label;
            File.Delete(path);
            using (var stream = File.Open(path, FileMode.CreateNew, FileAccess.Write, FileShare.Read))
            using (var writer = new StreamWriter(stream, Encoding.ASCII)) writer.WriteLine(entry);
            pendingFailureLogged = File.Exists(PendingBackup);
        } catch (Exception) { /* Diagnostic output must never interrupt recovery. */ }
        return "{\"ok\":false,\"code\":\""+label+"\"}";
    }

    static void Restore() {
        if (File.Exists(PendingBackup)) {
            try { File.Replace(PendingBackup, GamePath, null); }
            catch (Exception) {
                Report("-", UpdateIssue.Startup, UpdateIssue.Replace);
                throw;
            }
            // A failed /listo already recorded the version and the reason for this rollback.
            if (!pendingFailureLogged) Report("-", UpdateIssue.Startup, UpdateIssue.Startup);
        }
        File.Delete(DownloadPath);
    }
    static string HandleCommand(string action, string version) {
        var currentVersion = UpdatePackage.ReadVersion(GamePath);
        if (action=="listo") {
            if (currentVersion!=version) return Report(version, UpdateIssue.Startup, UpdateIssue.Startup);
            if (!File.Exists(PendingBackup)) {
                startupConfirmed = true;
                return Ok;
            }
            try {
                if (File.Exists(PreviousVersion)) File.Replace(PendingBackup, PreviousVersion, null);
                else File.Move(PendingBackup, PreviousVersion);
            } catch (IOException) { return Report(version, UpdateIssue.Startup, UpdateIssue.Replace); }
            startupConfirmed = true;
            return "{\"ok\":true,\"actualizado\":true}";
        }
        if (!startupConfirmed || File.Exists(PendingBackup)) return Report(version, UpdateIssue.Startup, UpdateIssue.Startup);
        if (new Version(version)<=new Version(currentVersion)) return Report(version, UpdateIssue.Metadata, UpdateIssue.Validation);
        try {
            UpdatePackage.Download(version, DownloadPath);
            if (UpdatePackage.ReadVersion(DownloadPath)!=version || UpdatePackage.ReadVersion(GamePath)!=currentVersion)
                return Report(version, UpdateIssue.Replace, UpdateIssue.Validation);
            try { File.Replace(DownloadPath, GamePath, PendingBackup); }
            catch (IOException) { return Report(version, UpdateIssue.Replace, UpdateIssue.Replace); }
            pendingFailureLogged = false;
            deadline = DateTime.UtcNow.AddMinutes(2);
            startupConfirmed = false;
            return Ok;
        } finally { File.Delete(DownloadPath); }
    }

    static void Respond(NetworkStream stream, string status, string data) {
        var response=Encoding.ASCII.GetBytes("HTTP/1.1 "+status+"\r\n"+
            "Content-Type: application/json\r\nCache-Control: no-store\r\nConnection: close\r\n"+
            "Access-Control-Allow-Origin: null\r\nAccess-Control-Allow-Methods: POST\r\n"+
            "Access-Control-Allow-Private-Network: true\r\n"+
            "Content-Length: "+data.Length+"\r\n\r\n"+data);
        stream.Write(response,0,response.Length);
    }
    static void HandleClient(TcpClient client) {
        client.ReceiveTimeout=2000;
        client.SendTimeout=2000;
        using (NetworkStream stream=client.GetStream()) {
            var timer=Stopwatch.StartNew();
            var buffer=new byte[8192];
            int total=0;
            string requestText="";
            while (total<buffer.Length && timer.ElapsedMilliseconds<3000) {
                int n=stream.Read(buffer,total,buffer.Length-total);
                if (n<=0) return;
                total+=n;
                requestText=Encoding.ASCII.GetString(buffer,0,total);
                if (requestText.Contains("\r\n\r\n")) break;
            }
            if (!requestText.EndsWith("\r\n\r\n",StringComparison.Ordinal)) return;
            string[] lines=requestText.Split(new[]{"\r\n"},StringSplitOptions.None);
            Match route=Regex.Match(lines[0],@"\A(POST|OPTIONS) /"+token+@"/(listo|instalar)/([0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}) HTTP/1\.1\z");
            bool valid=route.Success;
            int hosts=0, origins=0;
            for(int i=1;i<lines.Length-2;i++){
                int colon=lines[i].IndexOf(':');
                if(colon<1)return;
                string header=lines[i].Substring(0,colon).ToLowerInvariant(), value=lines[i].Substring(colon+1).Trim();
                if(header=="host"){hosts++;valid&=value==host;}
                if(header=="origin"){origins++;valid&=value=="null";}
                if(header=="transfer-encoding" || (header=="content-length" && value!="0"))valid=false;
            }
            if(!valid || hosts!=1 || origins!=1){Respond(stream,"403 Forbidden",Failure);return;}
            if(route.Groups[1].Value=="OPTIONS"){Respond(stream,"204 No Content","");return;}
            string result, version = route.Groups[3].Value;
            try { result=HandleCommand(route.Groups[2].Value,version); }
            catch (PackageFailure e) { result=Report(version, e.Stage, e.Code); }
            catch (InvalidDataException) { result=Report(version, UpdateIssue.Metadata, UpdateIssue.Validation); }
            catch (UnauthorizedAccessException) { result=Report(version, UpdateIssue.Storage, UpdateIssue.Storage); }
            catch (IOException) { result=Report(version, UpdateIssue.Storage, UpdateIssue.Storage); }
            catch (Exception) { result=Report(version, UpdateIssue.Unknown, UpdateIssue.Unknown); }
            Respond(stream,"200 OK",result);
        }
    }

    static string StartListener(TcpListener listener) {
        var bytes=new byte[32];
        using(var rng=RandomNumberGenerator.Create())rng.GetBytes(bytes);
        token=BitConverter.ToString(bytes).Replace("-","").ToLowerInvariant();
        listener.Start(4);
        int port=((IPEndPoint)listener.LocalEndpoint).Port;
        host="127.0.0.1:"+port;
        return "#taller="+port+"."+token;
    }

    [STAThread]
    static int Main() {
        using(var mutex=new Mutex(false,@"Local\TallerSantiago-"+
                System.Security.Principal.WindowsIdentity.GetCurrent().User.Value+
#if TEST_BUILD
                "-"+Root.GetHashCode()
#else
                "-juego"
#endif
        )){
            try { if(!mutex.WaitOne(1500))return 0; }
            catch (AbandonedMutexException) { }
            var listener=new TcpListener(IPAddress.Loopback,0);
            try {
                Restore();
                string fragment="";
                try {fragment=StartListener(listener);} catch(SocketException){ }
#if TEST_BUILD
                if(fragment=="")return 4;
                File.WriteAllText(Path.Combine(Root,"session.txt"),fragment);
                var startedAt=DateTime.UtcNow;
                while(!File.Exists(Path.Combine(Root,"stop.txt")) && DateTime.UtcNow-startedAt<TimeSpan.FromMinutes(5)){
#else
                string args="--app=\""+new Uri(GamePath).AbsoluteUri+fragment+"\" --user-data-dir=\""+ProfilePath+
                    "\" --no-first-run --no-default-browser-check --disable-background-mode --autoplay-policy=no-user-gesture-required --start-maximized";
                using (Process browser=Process.Start(WindowsEnvironment.Edge(),args)){
                if(fragment=="")return 0;
                while(!browser.HasExited){
#endif
                    if(File.Exists(PendingBackup)&&DateTime.UtcNow>=deadline)Restore();
                    if(!listener.Pending()){Thread.Sleep(150);continue;}
                    try {using(TcpClient client=listener.AcceptTcpClient())HandleClient(client);}
                    catch(IOException){}
                    catch(SocketException){}
                }
#if !TEST_BUILD
                }
#endif
                Restore();
                return 0;
            }catch(Exception){
#if !TEST_BUILD
                MessageBox.Show("No se pudo abrir el taller. Cierra el juego y vuelve a abrirlo. Si sigue fallando, pide a un adulto que revise la instalación sin borrar tu partida.","Taller de Santiago");
#endif
                return 1;
            }finally{listener.Stop();mutex.ReleaseMutex();}
        }
    }
}
