'use strict';
// node instalador/test-paquete.cjs. Sin red ni cambios en la instalación.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const origen=path.join(__dirname,'Paquete.cs');
const csc=path.join(process.env.SystemRoot,'Microsoft.NET','Framework','v4.0.30319','csc.exe');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'taller-paquete-'));
const opciones={cwd:dir,windowsHide:true,timeout:30000,encoding:'utf8'};
function compilar(args){
 const salida=execFileSync(csc,['/nologo','/codepage:65001','/r:System.Web.Extensions.dll',...args,origen],opciones);
 if(salida)process.stdout.write(salida);
}
try{
 // Primero se verifica la compilación real. En la segunda se enlazan dobles locales
 // con los mismos nombres y se comprueba que todas las solicitudes pasan por ellos.
 compilar(['/target:library','/out:Paquete.dll']);
 const casos=String.raw`
using System;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Collections.Generic;

class HttpWebResponse : IDisposable {
    public HttpStatusCode StatusCode;
    public WebHeaderCollection Headers = new WebHeaderCollection();
    public long ContentLength;
    readonly byte[] cuerpo;
    public HttpWebResponse(byte[] datos, int codigo=200, long? largo=null) {
        cuerpo = datos;
        ContentLength = largo ?? datos.Length;
        StatusCode = (HttpStatusCode)codigo;
    }
    public Stream GetResponseStream() { return new MemoryStream(cuerpo); }
    public void Dispose() {}
}
class HttpWebRequest {
    public string UserAgent, Accept;
    public bool AllowAutoRedirect=true, UseDefaultCredentials=true;
    public int Timeout, ReadWriteTimeout;
    public object Credentials=new object(), Proxy=new object(), CookieContainer=new object();
    public HttpWebResponse GetResponse() {
        if (AllowAutoRedirect || UseDefaultCredentials || Credentials!=null || Proxy==null ||
            CookieContainer!=null || String.IsNullOrEmpty(UserAgent) || String.IsNullOrEmpty(Accept) ||
            Timeout<=0 || ReadWriteTimeout<=0) throw new Exception("Solicitud inesperada");
        if (WebRequest.cola.Count==0) throw new WebException("Error " + WebRequest.firmada);
        return WebRequest.cola.Dequeue();
    }
}
static class WebRequest {
    const string repo = "arenascar06/santiago-s-workstation/releases/";
    const string nombre = "Taller-Santiago-v1.4.1.html";
    const string ficha = "https://api.github.com/repos/"+repo+"tags/v1.4.1";
    const string archivo = "https://github.com/"+repo+"download/v1.4.1/"+nombre;
    public const string firmada = "https://release-assets.githubusercontent.com/juego?sig=DATO-PRIVADO";
    static List<string> peticiones=new List<string>();
    public static Queue<HttpWebResponse> cola=new Queue<HttpWebResponse>();
    public static HttpWebRequest Create(Uri url) {
        peticiones.Add(url.OriginalString);
        return new HttpWebRequest();
    }
    static HttpWebResponse Salto(string url) {
        var r=new HttpWebResponse(new byte[0],302);
        r.Headers["Location"]=url;
        return r;
    }
    static string Ficha(byte[] juego) {
        string huella;
        using(var h=SHA256.Create()) huella=BitConverter.ToString(h.ComputeHash(juego)).Replace("-","").ToLowerInvariant();
        return "{\"tag_name\":\"v1.4.1\",\"draft\":false,\"prerelease\":false,\"assets\":[{\"name\":\"otro\"},"+
            "{\"name\":\""+nombre+"\",\"state\":\"uploaded\",\"size\":"+juego.Length+",\"digest\":\"sha256:"+huella+"\"}]}";
    }
    static HttpWebResponse Json(string json) { return new HttpWebResponse(Encoding.UTF8.GetBytes(json)); }
    static void Ver(bool ok, string mensaje) { if(!ok)throw new Exception(mensaje); }
    static int cuenta;
    static void Probar(string version, bool valido, int pasos, params HttpWebResponse[] respuestas) {
        peticiones.Clear();cola=new Queue<HttpWebResponse>(respuestas);
        string ruta="juego"+(++cuenta)+".tmp";
        Exception fallo=null;
        try { Paquete.Descargar(version,ruta); }
        catch(Exception e){ fallo=e; }
        string id="Prueba "+cuenta;
        Ver(valido==(fallo==null),id+" resultado incorrecto");
        Ver(fallo==null||!fallo.ToString().Contains("DATO-PRIVADO"),id+" muestra datos de la URL");
        Ver(peticiones.Count==pasos,id+" peticiones "+peticiones.Count+" en vez de "+pasos);
        string[] urls={ficha,archivo,firmada};
        for(int i=0;i<pasos;i++)Ver(peticiones[i]==urls[i],id+" destino inesperado");
        if(valido)Ver(Paquete.VersionDe(ruta)==version,id+" no recupera la versión");
    }
    static void Main() {
        const string v="1.4.1", meta="<meta name=\"taller-version\" content=\"1.4.1\">";
        string html="<!doctype html>"+meta+new string('x',150000);
        byte[] juego=Encoding.UTF8.GetBytes(html);
        string json=Ficha(juego);
        var ok=new HttpWebResponse(juego);
        Probar(v,true,2,Json(json),ok);
        Probar(v,true,3,Json(json),Salto(firmada),new HttpWebResponse(juego,200,-1));
        foreach(string mal in new[]{null,"","v1.4.1","1.4","1.4.1.0","1.4.1-beta","1.4.1\n","1.04.1","1.4.1/..","1.4.1?x=5"})
            Probar(mal,false,0);
        foreach(string mal in new[]{"{",json.Replace("v1.4.1","v1.4.2"),json.Replace("\"draft\":false","\"draft\":true"),
            json.Replace("\"prerelease\":false","\"prerelease\":true"),json.Replace("\"draft\":false","\"b\":false"),
            json.Replace(nombre,"otro.html"),json.Replace("uploaded","new"),json.Replace("digest","otro"),
            json.Replace("sha256:","sha1:"),json.Replace("sha256:","sha256:z"),json.Replace("otro",nombre),
            json.Replace(juego.Length.ToString(),"209715201"),json.Replace(juego.Length.ToString(),"32")})
            Probar(v,false,1,Json(mal));
        Probar(v,false,1,Salto(firmada));
        Probar(v,false,1,new HttpWebResponse(new byte[2097153],200,-1));
        foreach(string url in new[]{"https://otro.invalid/juego","http://release-assets.githubusercontent.com/juego",
            "https://release-assets.githubusercontent.com:8443/juego","https://release-assets.githubusercontent.com.ejemplo.net/",
            "https://user@release-assets.githubusercontent.com/x","http://127.0.0.1/juego","/relativa","https://github.com/a"})
            Probar(v,false,2,Json(json),Salto(url));
        Probar(v,false,3,Json(json),Salto(firmada),Salto(firmada));
        Probar(v,false,3,Json(json),Salto(firmada));
        Probar(v,false,2,Json(json),new HttpWebResponse(juego,206));
        Probar(v,false,2,Json(json),new HttpWebResponse(juego,200,juego.Length+1));
        Probar(v,false,2,Json(json),new HttpWebResponse(new byte[juego.Length+1],200,-1));
        Probar(v,false,2,Json(json),new HttpWebResponse(new byte[juego.Length-1],200,-1));
        byte[] alterado=(byte[])juego.Clone();alterado[juego.Length-1]^=1;
        Probar(v,false,2,Json(json),new HttpWebResponse(alterado));
        foreach(string mal in new[]{html.Replace(meta,""),html.Replace(v,"1.4.2"),meta+html,new string('x',1024)+html}){
            byte[] bytes=Encoding.UTF8.GetBytes(mal);
            Probar(v,false,2,Json(Ficha(bytes)),new HttpWebResponse(bytes));
        }
        string existe="juego"+(cuenta+1)+".tmp";
        File.WriteAllText(existe,"anterior");
        Probar(v,false,2,Json(json),ok);
        Ver(File.ReadAllText(existe)=="anterior","Sobrescribió un archivo existente");
        Console.OutputEncoding=Encoding.UTF8;
        Console.WriteLine("Paquete · "+cuenta+" pruebas locales correctas. Sin acceso a la red.");
    }
}
`;
 fs.writeFileSync(path.join(dir,'Casos.cs'),casos,'utf8');
 compilar(['/target:exe','/out:Casos.exe','Casos.cs']);
 const resultado=execFileSync(path.join(dir,'Casos.exe'),[],opciones);
 assert.match(resultado,/pruebas locales correctas/);
 process.stdout.write(resultado);
}finally{
 if(path.dirname(dir)===path.resolve(os.tmpdir())&&path.basename(dir).startsWith('taller-paquete-'))
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:4,retryDelay:250});
}
