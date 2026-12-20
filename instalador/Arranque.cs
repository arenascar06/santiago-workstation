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

// Solo sirve dos operaciones en loopback. No sirve archivos ni admite rutas o URL del navegador.
static class Arranque {
    static readonly string Raiz = AppDomain.CurrentDomain.BaseDirectory;
    static readonly string Pagina = Path.Combine(Raiz, "Santiago.html");
    static readonly string Perfil = Path.GetFullPath(Path.Combine(Raiz, "..", "Partida"));
    static readonly string Pendiente = Pagina + ".pendiente";
    static readonly string Anterior = Pagina + ".anterior";
    static readonly string Descarga = Pagina + ".descarga";
    const string Ok = "{\"ok\":true}";
    const string Fallo = "{\"ok\":false}";
    static string clave, host;
    static DateTime limite;
    static bool inicioConfirmado;

    static void Restaurar() {
        if (File.Exists(Pendiente)) File.Replace(Pendiente, Pagina, null);
        File.Delete(Descarga);
    }
    static string Operar(string accion, string version) {
        var actual = Paquete.VersionDe(Pagina);
        if (accion=="listo") {
            if (actual!=version) return Fallo;
            inicioConfirmado = true;
            if (!File.Exists(Pendiente)) return Ok;
            if (File.Exists(Anterior)) File.Replace(Pendiente, Anterior, null);
            else File.Move(Pendiente, Anterior);
            return "{\"ok\":true,\"actualizado\":true}";
        }
        if (!inicioConfirmado || File.Exists(Pendiente) || new Version(version)<=new Version(actual)) return Fallo;
        try {
#if ENSAYO
            // Datos del perfil de prueba sin acceso externo, con validador real en producción.
            File.Copy(Path.Combine(Raiz, "ensayo.html"), Descarga);
#else
            Paquete.Descargar(version, Descarga);
#endif
            if (Paquete.VersionDe(Descarga)!=version || Paquete.VersionDe(Pagina)!=actual) return Fallo;
            File.Replace(Descarga, Pagina, Pendiente);
            limite = DateTime.UtcNow.AddMinutes(2);
            inicioConfirmado = false;
            return Ok;
        } finally { File.Delete(Descarga); }
    }

    static void Responder(NetworkStream canal, string estado, string datos) {
        var respuesta=Encoding.ASCII.GetBytes("HTTP/1.1 "+estado+"\r\n"+
            "Content-Type: application/json\r\nCache-Control: no-store\r\nConnection: close\r\n"+
            "Access-Control-Allow-Origin: null\r\nAccess-Control-Allow-Methods: POST\r\n"+
            "Access-Control-Allow-Private-Network: true\r\n"+
            "Content-Length: "+datos.Length+"\r\n\r\n"+datos);
        canal.Write(respuesta,0,respuesta.Length);
    }
    static void Atender(TcpClient cliente) {
        cliente.ReceiveTimeout=2000;
        cliente.SendTimeout=2000;
        using (NetworkStream canal=cliente.GetStream()) {
            var reloj=Stopwatch.StartNew();
            var buffer=new byte[8192];
            int total=0;
            string texto="";
            while (total<buffer.Length && reloj.ElapsedMilliseconds<3000) {
                int n=canal.Read(buffer,total,buffer.Length-total);
                if (n<=0) return;
                total+=n;
                texto=Encoding.ASCII.GetString(buffer,0,total);
                if (texto.Contains("\r\n\r\n")) break;
            }
            if (!texto.EndsWith("\r\n\r\n",StringComparison.Ordinal)) return;
            string[] partes=texto.Split(new[]{"\r\n"},StringSplitOptions.None);
            Match ruta=Regex.Match(partes[0],@"\A(POST|OPTIONS) /"+clave+@"/(listo|instalar)/([0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}) HTTP/1\.1\z");
            bool valido=ruta.Success;
            int hosts=0, origenes=0;
            for(int i=1;i<partes.Length-2;i++){
                int dos=partes[i].IndexOf(':');
                if(dos<1)return;
                string campo=partes[i].Substring(0,dos).ToLowerInvariant(), valor=partes[i].Substring(dos+1).Trim();
                if(campo=="host"){hosts++;valido&=valor==host;}
                if(campo=="origin"){origenes++;valido&=valor=="null";}
                if(campo=="transfer-encoding" || (campo=="content-length" && valor!="0"))valido=false;
            }
            if(!valido || hosts!=1 || origenes!=1){Responder(canal,"403 Forbidden",Fallo);return;}
            if(ruta.Groups[1].Value=="OPTIONS"){Responder(canal,"204 No Content","");return;}
            string resultado;
            try { resultado=Operar(ruta.Groups[2].Value,ruta.Groups[3].Value); }
            catch(Exception) { resultado=Fallo; }
            Responder(canal,"200 OK",resultado);
        }
    }

    static string Canal(TcpListener escucha) {
        var bytes=new byte[32];
        using(var rng=RandomNumberGenerator.Create())rng.GetBytes(bytes);
        clave=BitConverter.ToString(bytes).Replace("-","").ToLowerInvariant();
        escucha.Start(4);
        int puerto=((IPEndPoint)escucha.LocalEndpoint).Port;
        host="127.0.0.1:"+puerto;
        return "#taller="+puerto+"."+clave;
    }

    [STAThread]
    static int Main() {
        using(var bloqueo=new Mutex(false,@"Local\TallerSantiago-"+
                System.Security.Principal.WindowsIdentity.GetCurrent().User.Value+
#if ENSAYO
                "-"+Raiz.GetHashCode()
#else
                "-juego"
#endif
        )){
            try { if(!bloqueo.WaitOne(1500))return 0; }
            catch (AbandonedMutexException) { }
            var escucha=new TcpListener(IPAddress.Loopback,0);
            try {
                Restaurar();
                string fragmento="";
                try {fragmento=Canal(escucha);} catch(SocketException){ }
#if ENSAYO
                if(fragmento=="")return 4;
                File.WriteAllText(Path.Combine(Raiz,"sesion.txt"),fragmento);
                var inicio=DateTime.UtcNow;
                while(!File.Exists(Path.Combine(Raiz,"salir.txt")) && DateTime.UtcNow-inicio<TimeSpan.FromMinutes(5)){
#else
                string args="--app=\""+new Uri(Pagina).AbsoluteUri+fragmento+"\" --user-data-dir=\""+Perfil+
                    "\" --no-first-run --no-default-browser-check --disable-background-mode --autoplay-policy=no-user-gesture-required --start-maximized";
                using (Process navegador=Process.Start(Equipo.Edge(),args)){
                if(fragmento=="")return 0;
                while(!navegador.HasExited){
#endif
                    if(File.Exists(Pendiente)&&DateTime.UtcNow>=limite)Restaurar();
                    if(!escucha.Pending()){Thread.Sleep(150);continue;}
                    try {using(TcpClient cliente=escucha.AcceptTcpClient())Atender(cliente);}
                    catch(IOException){}
                    catch(SocketException){}
                }
#if !ENSAYO
                }
#endif
                Restaurar();
                return 0;
            }catch(Exception){
#if !ENSAYO
                MessageBox.Show("No se pudo abrir el taller. Cierra el juego y vuelve a abrirlo. Si sigue fallando, pide ayuda para usar el instalador.","Taller de Santiago");
#endif
                return 1;
            }finally{escucha.Stop();bloqueo.ReleaseMutex();}
        }
    }
}
