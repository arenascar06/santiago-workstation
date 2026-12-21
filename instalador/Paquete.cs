using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;
using System.Collections.Generic;

internal static class Paquete {
    const string Repositorio = "arenascar06/santiago-workstation";
    const string Almacen = "release-assets.githubusercontent.com";
    const int Maximo = 200 * 1024 * 1024;
    const int MaximoFicha = 2 * 1024 * 1024;
    const int MaximoIndice = 4096;
    const int Bloque = 40 * 1024 * 1024;
    const string Numero = @"(?:0|[1-9][0-9]{0,4})";
    const string Patron = Numero + @"\." + Numero + @"\." + Numero;
    enum Recurso { Ficha, Indice, Html }

    static bool Valida(string version) {
        Version numero;
        return version != null && Regex.IsMatch(version, @"\A" + Patron + @"\z") &&
            Version.TryParse(version, out numero);
    }

    static string Cabecera(Stream datos) {
        byte[] bytes = new byte[1024];
        int usados = 0, n;
        while (usados < bytes.Length && (n = datos.Read(bytes, usados, bytes.Length - usados)) > 0) usados += n;
        string inicio = Encoding.ASCII.GetString(bytes, 0, usados);
        Match marca = Regex.Match(inicio, "<meta name=\"taller-version\" content=\"(" + Patron + ")\">");
        if (!marca.Success || marca.NextMatch().Success || !Valida(marca.Groups[1].Value))
            throw new InvalidDataException("No se encontró una versión válida del taller.");
        return marca.Groups[1].Value;
    }

    public static string VersionDe(string ruta) {
        using (var entrada = File.OpenRead(ruta)) return Cabecera(entrada);
    }

    static Uri Redireccion(string url) {
        Uri destino;
        if (String.IsNullOrEmpty(url) ||
            !url.StartsWith("https://" + Almacen + "/", StringComparison.OrdinalIgnoreCase) ||
            !Uri.TryCreate(url, UriKind.Absolute, out destino) || destino.Host != Almacen ||
            destino.Scheme != Uri.UriSchemeHttps || !destino.IsDefaultPort ||
            destino.UserInfo.Length != 0 || destino.Fragment.Length != 0)
            throw new InvalidDataException("El destino de descarga no es válido.");
        return destino;
    }

    static void Solicitar(string url, Recurso recurso, Action<Stream, long> recibir) {
#if ENSAYO
        // Solo se sustituye el transporte. El lanzador de prueba también exige una firma válida.
        string ruta = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "ensayo." + recurso.ToString().ToLowerInvariant());
        using (var entrada = File.OpenRead(ruta)) recibir(entrada, entrada.Length);
#else
        Uri destino = new Uri(url);
        try {
            for (int salto = 0; ; salto++) {
                var peticion = (HttpWebRequest)WebRequest.Create(destino);
                peticion.UserAgent = "TallerSantiago-Actualizador";
                peticion.Accept = recurso == Recurso.Ficha ? "application/vnd.github+json" :
                    recurso == Recurso.Indice ? "application/vnd.github.raw+json" : "application/octet-stream";
                peticion.AllowAutoRedirect = false;
                // Se respeta la configuración de proxy del equipo.
                peticion.UseDefaultCredentials = false;
                peticion.Credentials = null;
                peticion.CookieContainer = null;
                peticion.Timeout = 20000;
                peticion.ReadWriteTimeout = 30000;
                using (var respuesta = (HttpWebResponse)peticion.GetResponse()) {
                    int estado = (int)respuesta.StatusCode;
                    if (estado == 200) {
                        using (Stream entrada = respuesta.GetResponseStream())
                            recibir(entrada, respuesta.ContentLength);
                        return;
                    }
                    if (recurso != Recurso.Html || salto != 0 || (estado != 301 && estado != 302 && estado != 303 && estado != 307 && estado != 308))
                        throw new InvalidDataException("El servidor no entregó el archivo solicitado.");
                    destino = Redireccion(respuesta.Headers["Location"]);
                }
            }
        } catch (InvalidDataException) {
            throw;
        } catch (Exception ex) {
            // Una excepción de transporte puede incluir la URL temporal firmada.
            var red = ex as WebException;
            if (red != null && red.Response != null) red.Response.Close();
            throw new IOException(recurso != Recurso.Html ? "No se pudo consultar la versión publicada." :
                "No se pudo descargar o guardar el juego. Revisa la conexión y el espacio disponible.");
        }
#endif
    }

    static int Copiar(Stream entrada, Stream salida, int limite, SHA256 hash) {
        var reloj = Stopwatch.StartNew();
        var buffer = new byte[65536];
        int total = 0, n;
        while ((n = entrada.Read(buffer, 0, buffer.Length)) > 0) {
            if (reloj.Elapsed.TotalMinutes > 3) throw new IOException("Se agotó el tiempo de descarga.");
            if (n > limite - total) throw new InvalidDataException("La descarga supera el tamaño anunciado.");
            salida.Write(buffer, 0, n);
            if (hash != null) hash.TransformBlock(buffer, 0, n, buffer, 0);
            total += n;
        }
        return total;
    }

    static string LeerTexto(Stream entrada, long largo, int maximo) {
        if (largo > maximo) throw new InvalidDataException("La ficha de publicación es demasiado grande.");
        using (var memoria = new MemoryStream()) {
            int total = Copiar(entrada, memoria, maximo, null);
            if (largo >= 0 && largo != total) throw new InvalidDataException("La ficha de publicación está incompleta.");
            return new UTF8Encoding(false, true).GetString(memoria.ToArray());
        }
    }

    static Dictionary<string, object> Objeto(string texto) {
        try {
            var lector = new JavaScriptSerializer { MaxJsonLength = MaximoFicha, RecursionLimit = 32 };
            return lector.DeserializeObject(texto) as Dictionary<string, object>;
        } catch (Exception) {
            throw new InvalidDataException("No se pudo leer la ficha de publicación.");
        }
    }

    static object Dato(Dictionary<string, object> ficha, string clave) {
        object valor;
        return ficha != null && ficha.TryGetValue(clave, out valor) ? valor : null;
    }

    static byte[] Base64Url(string valor) {
        string base64 = valor.Replace('-', '+').Replace('_', '/');
        byte[] bytes = Convert.FromBase64String(base64.PadRight((base64.Length + 3) / 4 * 4, '='));
        if (Convert.ToBase64String(bytes).TrimEnd('=') != base64)
            throw new InvalidDataException("Codificación de firma incorrecta.");
        return bytes;
    }

    static void VerificarIndice(string texto, string version, int tamano, string huella) {
        var indice = Objeto(texto);
        string firma = Dato(indice, "firma") as string;
        var recibidos = Dato(indice, "datos") as Dictionary<string, object>;
        var partes = Dato(recibidos, "partes") as object[];
        if (firma == null || !Regex.IsMatch(firma, @"\A[A-Za-z0-9_-]{86}\z") ||
            partes == null || partes.Length != (tamano + Bloque - 1) / Bloque ||
            !Array.TrueForAll(partes, p => p is string && Regex.IsMatch((string)p, @"\A[a-f0-9]{64}\z")))
            throw new InvalidDataException("El índice firmado no es válido.");

        // Formato exacto de publicar-portatil.cjs. Vincula la versión, el tamaño y la huella de GitHub.
        var datos = new { producto = "TallerSantiago", formato = 1, version, bytes = tamano, sha256 = huella, partes };
        var json = new JavaScriptSerializer();
        if (texto.TrimEnd('\r', '\n') != json.Serialize(new { datos, firma }))
            throw new InvalidDataException("El índice no corresponde al juego publicado.");
        byte[] mensaje = Encoding.UTF8.GetBytes("TALLER-PORTATIL-1\n" + json.Serialize(datos));
        using (var recurso = typeof(Paquete).Assembly.GetManifestResourceStream("editor"))
        using (var editor = new ECDsaCng()) {
            var clave = Objeto(LeerTexto(recurso, recurso.Length, MaximoIndice));
            editor.ImportParameters(new ECParameters {
                Curve = ECCurve.NamedCurves.nistP256,
                Q = new ECPoint { X = Base64Url((string)clave["x"]), Y = Base64Url((string)clave["y"]) }
            });
            editor.HashAlgorithm = CngAlgorithm.Sha256;
            if (!editor.VerifyData(mensaje, Base64Url(firma)))
                throw new InvalidDataException("La firma del editor no es válida.");
        }
    }

    public static void Descargar(string version, string archivoTemporal) {
        if (!Valida(version)) throw new ArgumentException("La versión solicitada no es válida.");
        string tag = "v" + version;
        string nombre = "Taller-Santiago-" + tag + ".html";
        ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
        Dictionary<string, object> ficha = null;
        const string api = "https://api.github.com/repos/" + Repositorio;
        Solicitar(api + "/releases/tags/" + tag, Recurso.Ficha,
            (entrada, largo) => { ficha = Objeto(LeerTexto(entrada, largo, MaximoFicha)); });
        var archivos = Dato(ficha, "assets") as object[];
        if (!tag.Equals(Dato(ficha, "tag_name")) || !false.Equals(Dato(ficha, "draft")) ||
            !false.Equals(Dato(ficha, "prerelease")) || archivos == null)
            throw new InvalidDataException("No es una versión estable del taller.");
        Dictionary<string, object> activo = null;
        foreach (object item in archivos) {
            var candidato = item as Dictionary<string, object>;
            if (!nombre.Equals(Dato(candidato, "name"))) continue;
            if (activo != null) throw new InvalidDataException("La publicación contiene dos juegos con el mismo nombre.");
            activo = candidato;
        }
        object tamano = Dato(activo, "size");
        string digest = Dato(activo, "digest") as string;
        if (!"uploaded".Equals(Dato(activo, "state")) || !(tamano is int) || (int)tamano < 1024 ||
            (int)tamano > Maximo || digest == null || !Regex.IsMatch(digest, @"\Asha256:[A-Fa-f0-9]{64}\z"))
            throw new InvalidDataException("Falta el juego publicado o su comprobante de integridad.");
        // La ficha no decide a qué URL nos conectamos.
        Solicitar(api + "/contents/indice.json?ref=taller-portatil-" + tag, Recurso.Indice,
            (entrada, largo) => VerificarIndice(LeerTexto(entrada, largo, MaximoIndice), version,
                (int)tamano, digest.Substring(7).ToLowerInvariant()));
        Solicitar("https://github.com/" + Repositorio + "/releases/download/" + tag + "/" + nombre, Recurso.Html,
            (entrada, largo) => {
                if (largo >= 0 && largo != (int)tamano)
                    throw new InvalidDataException("El tamaño anunciado no coincide con el publicado.");
                using (var archivo = File.Open(archivoTemporal, FileMode.CreateNew, FileAccess.ReadWrite, FileShare.None))
                using (var hash = SHA256.Create()) {
                    int total = Copiar(entrada, archivo, (int)tamano, hash);
                    hash.TransformFinalBlock(new byte[0], 0, 0);
                    string valor = BitConverter.ToString(hash.Hash).Replace("-", "");
                    if (total != (int)tamano || !valor.Equals(digest.Substring(7), StringComparison.OrdinalIgnoreCase))
                        throw new InvalidDataException("El archivo llegó incompleto o alterado.");
                    archivo.Position = 0;
                    if (Cabecera(archivo) != version)
                        throw new InvalidDataException("La versión del archivo no coincide con la publicación.");
                }
            });
    }
}
