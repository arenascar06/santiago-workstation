'use strict';
// Run node installer/test-package.cjs offline without touching the installation.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {generateKeyPairSync}=require('node:crypto');
const {pack}=require('../scripts/publish-portable.cjs');
const source=path.join(__dirname,'UpdatePackage.cs');
const csc=path.join(process.env.SystemRoot,'Microsoft.NET','Framework','v4.0.30319','csc.exe');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'workshop-package-'));
const options={cwd:dir,windowsHide:true,timeout:30000,encoding:'utf8'};
function build(args){
 const output=execFileSync(csc,['/nologo','/codepage:65001','/r:System.Web.Extensions.dll','/resource:editor.json,editor',...args,source],options);
 if(output)process.stdout.write(output);
}
try{
 const {publicKey,privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 fs.writeFileSync(path.join(dir,'editor.json'),JSON.stringify(publicKey.export({format:'jwk'})));
 const meta='<meta name="taller-version" content="1.4.1">',html='<!doctype html>'+meta+'x'.repeat(150000);
 function sign(name,content,key=privateKey,version='1.4.1'){
  const {indice:index}=pack(Buffer.from(content),version,key);
  fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(index)+'\n')
 }
 sign('index',html);
 sign('wrong-key',html,generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey);
 sign('version',html,privateKey,'1.4.2');
 sign('size',html+'x');
 for(const [i,content] of [html.replace(meta,''),html.replace('1.4.1','1.4.2'),meta+html,'x'.repeat(1024)+html].entries())
  sign('header'+i,content);
 // Compile production code, then link local test doubles to verify every request.
 build(['/target:library','/out:UpdatePackage.dll']);
 const cases=String.raw`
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
    readonly byte[] body;
    public HttpWebResponse(byte[] data, int status=200, long? length=null) {
        body = data;
        ContentLength = length ?? data.Length;
        StatusCode = (HttpStatusCode)status;
    }
    public Stream GetResponseStream() { return new MemoryStream(body); }
    public void Dispose() {}
}
class HttpWebRequest {
    public string Url, UserAgent, Accept;
    public bool AllowAutoRedirect=true, UseDefaultCredentials=true;
    public int Timeout, ReadWriteTimeout;
    public object Credentials=new object(), Proxy=new object(), CookieContainer=new object();
    public HttpWebResponse GetResponse() {
        if (AllowAutoRedirect || UseDefaultCredentials || Credentials!=null || Proxy==null ||
            CookieContainer!=null || String.IsNullOrEmpty(UserAgent) || String.IsNullOrEmpty(Accept) ||
            Timeout<=0 || ReadWriteTimeout<=0) throw new Exception("Unexpected request");
        if (WebRequest.queue.Count==0) throw new WebException("Error " + WebRequest.signedUrl,
            WebRequest.timeout ? WebExceptionStatus.Timeout : WebExceptionStatus.ConnectFailure);
        return WebRequest.queue.Dequeue();
    }
}
static class WebRequest {
    const string repo = "arenascar06/santiago-workstation/releases/";
    const string name = "Taller-Santiago-v1.4.1.html";
    const string releaseUrl = "https://api.github.com/repos/"+repo+"tags/v1.4.1";
    const string indexUrl = "https://api.github.com/repos/arenascar06/santiago-workstation/contents/indice.json?ref=taller-portatil-v1.4.1";
    const string assetUrl = "https://github.com/"+repo+"download/v1.4.1/"+name;
    public const string signedUrl = "https://release-assets.githubusercontent.com/game?sig=PRIVATE-DATA";
    static List<HttpWebRequest> requests=new List<HttpWebRequest>();
    public static bool timeout;
    public static Queue<HttpWebResponse> queue=new Queue<HttpWebResponse>();
    public static HttpWebRequest Create(Uri url) {
        var request=new HttpWebRequest { Url=url.OriginalString };
        requests.Add(request);
        return request;
    }
    static HttpWebResponse Redirect(string url) {
        var r=new HttpWebResponse(new byte[0],302);
        r.Headers["Location"]=url;
        return r;
    }
    static string Release(byte[] game) {
        string digest;
        using(var h=SHA256.Create()) digest=BitConverter.ToString(h.ComputeHash(game)).Replace("-","").ToLowerInvariant();
        return "{\"tag_name\":\"v1.4.1\",\"draft\":false,\"prerelease\":false,\"assets\":[{\"name\":\"other\"},"+
            "{\"name\":\""+name+"\",\"state\":\"uploaded\",\"size\":"+game.Length+",\"digest\":\"sha256:"+digest+"\"}]}";
    }
    static HttpWebResponse Json(string json) { return new HttpWebResponse(Encoding.UTF8.GetBytes(json)); }
    static void Check(bool ok, string message) { if(!ok)throw new Exception(message); }
    static int count;
    static PackageFailure Test(string version, bool valid, int steps, params HttpWebResponse[] responses) {
        requests.Clear();queue=new Queue<HttpWebResponse>(responses);
        string path="game"+(++count)+".tmp";
        Exception failure=null;
        try { UpdatePackage.Download(version,path); }
        catch(Exception e){ failure=e; }
        string id="Test "+count;
        Check(valid==(failure==null),id+" unexpected result "+failure);
        Check(failure==null||!failure.ToString().Contains("PRIVATE-DATA"),id+" exposes URL data");
        Check(requests.Count==steps,id+" requests "+requests.Count+" instead of "+steps);
        string[] urls={releaseUrl,indexUrl,assetUrl,signedUrl};
        for(int i=0;i<steps;i++)Check(requests[i].Url==urls[i],id+" unexpected destination");
        if(steps>=2)Check(requests[1].Accept=="application/vnd.github.raw+json",id+" expected raw index");
        if(!valid&&steps==2)Check(!File.Exists(path),id+" wrote data before the index was verified");
        if(valid)Check(UpdatePackage.ReadVersion(path)==version,id+" could not read the version");
        return failure as PackageFailure;
    }
    static void CheckCode(PackageFailure failure, UpdateIssue stage, UpdateIssue code) {
        Check(failure!=null && failure.Stage==stage && failure.Code==code,"Unexpected error classification for "+stage+" / "+code);
    }
    static void Main() {
        const string v="1.4.1", meta="<meta name=\"taller-version\" content=\"1.4.1\">";
        string html="<!doctype html>"+meta+new string('x',150000);
        byte[] game=Encoding.UTF8.GetBytes(html);
        string json=Release(game);
        string index=File.ReadAllText("index.json");
        var signedIndex=Json(index);
        var ok=new HttpWebResponse(game);
        Test(v,true,3,Json(json),signedIndex,ok);
        Test(v,true,4,Json(json),signedIndex,Redirect(signedUrl),new HttpWebResponse(game,200,-1));
        foreach(string invalid in new[]{null,"","v1.4.1","1.4","1.4.1.0","1.4.1-beta","1.4.1\n","1.04.1","1.4.1/..","1.4.1?x=5"})
            Test(invalid,false,0);
        foreach(string invalid in new[]{"{",json.Replace("v1.4.1","v1.4.2"),json.Replace("\"draft\":false","\"draft\":true"),
            json.Replace("\"prerelease\":false","\"prerelease\":true"),json.Replace("\"draft\":false","\"b\":false"),
            json.Replace(name,"other.html"),json.Replace("uploaded","new"),json.Replace("digest","other"),
            json.Replace("sha256:","sha1:"),json.Replace("sha256:","sha256:z"),json.Replace("other",name),
            json.Replace(game.Length.ToString(),"209715201"),json.Replace(game.Length.ToString(),"32")})
            Test(v,false,1,Json(invalid));
        Test(v,false,1,Redirect(signedUrl));
        Test(v,false,1,new HttpWebResponse(new byte[2097153],200,-1));
        CheckCode(Test(v,false,1),UpdateIssue.Metadata,UpdateIssue.Metadata);
        CheckCode(Test(v,false,2,Json(json)),UpdateIssue.Index,UpdateIssue.Index);
        CheckCode(Test(v,false,2,Json(json),Json(File.ReadAllText("wrong-key.json"))),UpdateIssue.Index,UpdateIssue.Validation);
        timeout=true;
        CheckCode(Test(v,false,3,Json(json),signedIndex),UpdateIssue.Download,UpdateIssue.Timeout);
        timeout=false;
        Test(v,false,2,Json(json),Redirect(signedUrl));
        Test(v,false,2,Json(json),new HttpWebResponse(new byte[4097],200,-1));
        Test(v,false,2,Json(json),new HttpWebResponse(Encoding.UTF8.GetBytes(index),200,1));
        foreach(string invalid in new[]{"{","null","{}",File.ReadAllText("wrong-key.json"),File.ReadAllText("version.json"),
            File.ReadAllText("size.json"),index.Replace("TallerSantiago","Other"),index.Replace("\"formato\":1","\"formato\":2"),
            index.Replace("\"datos\":","\"extra\":0,\"datos\":"),index.Replace("\"firma\":","\"other\":"),
            index.Replace("\"partes\":[","\"partes\":[\"extra\","),index.Replace("\"firma\":\"","\"firma\":\"_")})
            Test(v,false,2,Json(json),Json(invalid));
        foreach(string url in new[]{"https://other.invalid/game","http://release-assets.githubusercontent.com/game",
            "https://release-assets.githubusercontent.com:8443/game","https://release-assets.githubusercontent.com.example.net/",
            "https://user@release-assets.githubusercontent.com/x","http://127.0.0.1/game","/relative","https://github.com/a"})
            Test(v,false,3,Json(json),signedIndex,Redirect(url));
        Test(v,false,4,Json(json),signedIndex,Redirect(signedUrl),Redirect(signedUrl));
        CheckCode(Test(v,false,4,Json(json),signedIndex,Redirect(signedUrl)),UpdateIssue.Download,UpdateIssue.Download);
        Test(v,false,3,Json(json),signedIndex,new HttpWebResponse(game,206));
        Test(v,false,3,Json(json),signedIndex,new HttpWebResponse(game,200,game.Length+1));
        Test(v,false,3,Json(json),signedIndex,new HttpWebResponse(new byte[game.Length+1],200,-1));
        Test(v,false,3,Json(json),signedIndex,new HttpWebResponse(new byte[game.Length-1],200,-1));
        byte[] tampered=(byte[])game.Clone();tampered[game.Length-1]^=1;
        Test(v,false,2,Json(Release(tampered)),signedIndex);
        CheckCode(Test(v,false,3,Json(json),signedIndex,new HttpWebResponse(tampered)),UpdateIssue.Download,UpdateIssue.Validation);
        int testCase=0;
        foreach(string invalid in new[]{html.Replace(meta,""),html.Replace(v,"1.4.2"),meta+html,new string('x',1024)+html}){
            byte[] bytes=Encoding.UTF8.GetBytes(invalid);
            Test(v,false,3,Json(Release(bytes)),Json(File.ReadAllText("header"+(testCase++)+".json")),new HttpWebResponse(bytes));
        }
        string existingFile="game"+(count+1)+".tmp";
        File.WriteAllText(existingFile,"previous");
        CheckCode(Test(v,false,3,Json(json),signedIndex,ok),UpdateIssue.Download,UpdateIssue.Storage);
        Check(File.ReadAllText(existingFile)=="previous","Overwrote an existing file");
        Console.OutputEncoding=Encoding.UTF8;
        Console.WriteLine("Package · "+count+" local tests passed. No network access.");
    }
}
`;
 fs.writeFileSync(path.join(dir,'Cases.cs'),cases,'utf8');
 build(['/target:exe','/out:Cases.exe','Cases.cs']);
 const result=execFileSync(path.join(dir,'Cases.exe'),[],options);
 assert.match(result,/local tests passed/);
 process.stdout.write(result);
}finally{
 if(path.dirname(dir)===path.resolve(os.tmpdir())&&path.basename(dir).startsWith('workshop-package-'))
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:4,retryDelay:250});
}
