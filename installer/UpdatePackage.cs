using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;
using System.Collections.Generic;

internal enum UpdateIssue { Metadata, Index, Download, Timeout, Validation, Storage, Replace, Startup, Unknown }

// Only these codes cross the launcher boundary. Transport errors can include signed URLs.
internal sealed class PackageFailure : IOException {
    public readonly UpdateIssue Stage, Code;
    public PackageFailure(UpdateIssue stage, UpdateIssue code) {
        Stage = stage;
        Code = code;
    }
}

internal static class UpdatePackage {
    const string Repository = "arenascar06/santiago-workstation";
    const string AssetHost = "release-assets.githubusercontent.com";
    const int MaxHtmlSize = 200 * 1024 * 1024;
    const int MaxReleaseSize = 2 * 1024 * 1024;
    const int MaxIndexSize = 4096;
    const int ChunkSize = 40 * 1024 * 1024;
    const string NumberPattern = @"(?:0|[1-9][0-9]{0,4})";
    const string VersionPattern = NumberPattern + @"\." + NumberPattern + @"\." + NumberPattern;
    enum Resource { Release, Index, Html }

    static bool IsValidVersion(string version) {
        Version number;
        return version != null && Regex.IsMatch(version, @"\A" + VersionPattern + @"\z") &&
            Version.TryParse(version, out number);
    }

    static string ReadHeader(Stream data) {
        byte[] bytes = new byte[1024];
        int count = 0, n;
        while (count < bytes.Length && (n = data.Read(bytes, count, bytes.Length - count)) > 0) count += n;
        string prefix = Encoding.ASCII.GetString(bytes, 0, count);
        Match meta = Regex.Match(prefix, "<meta name=\"taller-version\" content=\"(" + VersionPattern + ")\">");
        if (!meta.Success || meta.NextMatch().Success || !IsValidVersion(meta.Groups[1].Value))
            throw new InvalidDataException("No se encontró una versión válida del taller.");
        return meta.Groups[1].Value;
    }

    public static string ReadVersion(string path) {
        using (var input = File.OpenRead(path)) return ReadHeader(input);
    }

    static Uri ValidateRedirect(string url) {
        Uri destination;
        if (String.IsNullOrEmpty(url) ||
            !url.StartsWith("https://" + AssetHost + "/", StringComparison.OrdinalIgnoreCase) ||
            !Uri.TryCreate(url, UriKind.Absolute, out destination) || destination.Host != AssetHost ||
            destination.Scheme != Uri.UriSchemeHttps || !destination.IsDefaultPort ||
            destination.UserInfo.Length != 0 || destination.Fragment.Length != 0)
            throw new InvalidDataException("El destino de descarga no es válido.");
        return destination;
    }

    static UpdateIssue Classify(Exception error, UpdateIssue stage) {
        if (error is InvalidDataException || error is CryptographicException ||
            error is FormatException || error is DecoderFallbackException)
            return UpdateIssue.Validation;
        bool network = false;
        for (Exception e = error; e != null; e = e.InnerException) {
            var web = e as WebException;
            var socket = e as System.Net.Sockets.SocketException;
            if (e is TimeoutException || (web != null && web.Status == WebExceptionStatus.Timeout) ||
                (socket != null && socket.SocketErrorCode == System.Net.Sockets.SocketError.TimedOut))
                return UpdateIssue.Timeout;
            if (web != null || socket != null) network = true;
        }
        if (network || error is FileNotFoundException) return stage;
        if (error is IOException || error is UnauthorizedAccessException) return UpdateIssue.Storage;
        return UpdateIssue.Unknown;
    }

    static void Fetch(string url, Resource resource, Action<Stream, long> receive) {
        try {
#if TEST_BUILD
            // Replace only the transport. The test launcher still requires a valid signature.
            string path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "fixture." + resource.ToString().ToLowerInvariant());
            using (var input = File.OpenRead(path)) receive(input, input.Length);
#else
            Uri destination = new Uri(url);
            for (int redirect = 0; ; redirect++) {
                var request = (HttpWebRequest)WebRequest.Create(destination);
                request.UserAgent = "TallerSantiago-Actualizador";
                request.Accept = resource == Resource.Release ? "application/vnd.github+json" :
                    resource == Resource.Index ? "application/vnd.github.raw+json" : "application/octet-stream";
                request.AllowAutoRedirect = false;
                // Keep the system proxy settings.
                request.UseDefaultCredentials = false;
                request.Credentials = null;
                request.CookieContainer = null;
                request.Timeout = 20000;
                request.ReadWriteTimeout = 30000;
                using (var response = (HttpWebResponse)request.GetResponse()) {
                    int status = (int)response.StatusCode;
                    if (status == 200) {
                        using (Stream input = response.GetResponseStream())
                            receive(input, response.ContentLength);
                        return;
                    }
                    if (resource != Resource.Html || redirect != 0 || (status != 301 && status != 302 && status != 303 && status != 307 && status != 308))
                        throw new InvalidDataException("El servidor no entregó el archivo solicitado.");
                    destination = ValidateRedirect(response.Headers["Location"]);
                }
            }
#endif
        } catch (Exception ex) {
            var webError = ex as WebException;
            if (webError != null && webError.Response != null) webError.Response.Close();
            var stage = resource == Resource.Release ? UpdateIssue.Metadata :
                resource == Resource.Index ? UpdateIssue.Index : UpdateIssue.Download;
            throw new PackageFailure(stage, Classify(ex, stage));
        }
    }

    static int Copy(Stream input, Stream output, int limit, SHA256 hash) {
        var timer = Stopwatch.StartNew();
        var buffer = new byte[65536];
        int total = 0, n;
        while ((n = input.Read(buffer, 0, buffer.Length)) > 0) {
            if (timer.Elapsed.TotalMinutes > 3) throw new TimeoutException("Se agotó el tiempo de descarga.");
            if (n > limit - total) throw new InvalidDataException("La descarga supera el tamaño anunciado.");
            output.Write(buffer, 0, n);
            if (hash != null) hash.TransformBlock(buffer, 0, n, buffer, 0);
            total += n;
        }
        return total;
    }

    static string ReadText(Stream input, long length, int maxSize) {
        if (length > maxSize) throw new InvalidDataException("La ficha de publicación es demasiado grande.");
        using (var memory = new MemoryStream()) {
            int total = Copy(input, memory, maxSize, null);
            if (length >= 0 && length != total) throw new InvalidDataException("La ficha de publicación está incompleta.");
            return new UTF8Encoding(false, true).GetString(memory.ToArray());
        }
    }

    static Dictionary<string, object> ParseObject(string text) {
        try {
            var reader = new JavaScriptSerializer { MaxJsonLength = MaxReleaseSize, RecursionLimit = 32 };
            return reader.DeserializeObject(text) as Dictionary<string, object>;
        } catch (Exception) {
            throw new InvalidDataException("No se pudo leer la ficha de publicación.");
        }
    }

    static object GetValue(Dictionary<string, object> release, string key) {
        object value;
        return release != null && release.TryGetValue(key, out value) ? value : null;
    }

    static byte[] Base64Url(string value) {
        string base64 = value.Replace('-', '+').Replace('_', '/');
        byte[] bytes = Convert.FromBase64String(base64.PadRight((base64.Length + 3) / 4 * 4, '='));
        if (Convert.ToBase64String(bytes).TrimEnd('=') != base64)
            throw new InvalidDataException("Codificación de firma incorrecta.");
        return bytes;
    }

    static void VerifyIndex(string text, string version, int size, string digest) {
        var index = ParseObject(text);
        string signature = GetValue(index, "firma") as string;
        var payload = GetValue(index, "datos") as Dictionary<string, object>;
        var parts = GetValue(payload, "partes") as object[];
        if (signature == null || !Regex.IsMatch(signature, @"\A[A-Za-z0-9_-]{86}\z") ||
            parts == null || parts.Length != (size + ChunkSize - 1) / ChunkSize ||
            !Array.TrueForAll(parts, p => p is string && Regex.IsMatch((string)p, @"\A[a-f0-9]{64}\z")))
            throw new InvalidDataException("El índice firmado no es válido.");

        // Match publish-portable.cjs exactly. The signed fields bind the release version, size and GitHub digest.
        var data = new { producto = "TallerSantiago", formato = 1, version, bytes = size, sha256 = digest, partes = parts };
        var json = new JavaScriptSerializer();
        if (text.TrimEnd('\r', '\n') != json.Serialize(new { datos = data, firma = signature }))
            throw new InvalidDataException("El índice no corresponde al juego publicado.");
        byte[] message = Encoding.UTF8.GetBytes("TALLER-PORTATIL-1\n" + json.Serialize(data));
        using (var resource = typeof(UpdatePackage).Assembly.GetManifestResourceStream("editor"))
        using (var publisher = new ECDsaCng()) {
            var key = ParseObject(ReadText(resource, resource.Length, MaxIndexSize));
            publisher.ImportParameters(new ECParameters {
                Curve = ECCurve.NamedCurves.nistP256,
                Q = new ECPoint { X = Base64Url((string)key["x"]), Y = Base64Url((string)key["y"]) }
            });
            publisher.HashAlgorithm = CngAlgorithm.Sha256;
            if (!publisher.VerifyData(message, Base64Url(signature)))
                throw new InvalidDataException("La firma del editor no es válida.");
        }
    }

    public static void Download(string version, string tempFile) {
        if (!IsValidVersion(version)) throw new ArgumentException("La versión solicitada no es válida.");
        string tag = "v" + version;
        string assetName = "Taller-Santiago-" + tag + ".html";
        ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
        Dictionary<string, object> release = null;
        const string api = "https://api.github.com/repos/" + Repository;
        Fetch(api + "/releases/tags/" + tag, Resource.Release,
            (input, length) => { release = ParseObject(ReadText(input, length, MaxReleaseSize)); });
        var assets = GetValue(release, "assets") as object[];
        if (!tag.Equals(GetValue(release, "tag_name")) || !false.Equals(GetValue(release, "draft")) ||
            !false.Equals(GetValue(release, "prerelease")) || assets == null)
            throw new InvalidDataException("No es una versión estable del taller.");
        Dictionary<string, object> asset = null;
        foreach (object item in assets) {
            var candidate = item as Dictionary<string, object>;
            if (!assetName.Equals(GetValue(candidate, "name"))) continue;
            if (asset != null) throw new InvalidDataException("La publicación contiene dos juegos con el mismo nombre.");
            asset = candidate;
        }
        object size = GetValue(asset, "size");
        string digest = GetValue(asset, "digest") as string;
        if (!"uploaded".Equals(GetValue(asset, "state")) || !(size is int) || (int)size < 1024 ||
            (int)size > MaxHtmlSize || digest == null || !Regex.IsMatch(digest, @"\Asha256:[A-Fa-f0-9]{64}\z"))
            throw new InvalidDataException("Falta el juego publicado o su comprobante de integridad.");
        // Derive the URL independently of the release metadata.
        Fetch(api + "/contents/indice.json?ref=taller-portatil-" + tag, Resource.Index,
            (input, length) => VerifyIndex(ReadText(input, length, MaxIndexSize), version,
                (int)size, digest.Substring(7).ToLowerInvariant()));
        Fetch("https://github.com/" + Repository + "/releases/download/" + tag + "/" + assetName, Resource.Html,
            (input, length) => {
                if (length >= 0 && length != (int)size)
                    throw new InvalidDataException("El tamaño anunciado no coincide con el publicado.");
                using (var file = File.Open(tempFile, FileMode.CreateNew, FileAccess.ReadWrite, FileShare.None))
                using (var hash = SHA256.Create()) {
                    int total = Copy(input, file, (int)size, hash);
                    hash.TransformFinalBlock(new byte[0], 0, 0);
                    string value = BitConverter.ToString(hash.Hash).Replace("-", "");
                    if (total != (int)size || !value.Equals(digest.Substring(7), StringComparison.OrdinalIgnoreCase))
                        throw new InvalidDataException("El archivo llegó incompleto o alterado.");
                    file.Position = 0;
                    if (ReadHeader(file) != version)
                        throw new InvalidDataException("La versión del archivo no coincide con la publicación.");
                }
            });
    }
}
