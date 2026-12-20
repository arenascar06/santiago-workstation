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
    const string Repositorio = "arenascar06/santiago-s-workstation";
    const string Almacen = "release-assets.githubusercontent.com";
    const int Maximo = 200 * 1024 * 1024;
    const int MaximoFicha = 2 * 1024 * 1024;
    const string Numero = @"(?:0|[1-9][0-9]{0,9})";
    const string Patron = Numero + @"\." + Numero + @"\." + Numero;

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

    static void Solicitar(string url, bool ficha, Action<Stream, long> recibir) {
        Uri destino = new Uri(url);
        try {
            for (int salto = 0; ; salto++) {
                var peticion = (HttpWebRequest)WebRequest.Create(destino);
                peticion.UserAgent = "TallerSantiago-Actualizador";
                peticion.Accept = ficha ? "application/vnd.github+json" : "application/octet-stream";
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
                    if (ficha || salto != 0 || (estado != 301 && estado != 302 && estado != 303 && estado != 307 && estado != 308))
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
            throw new IOException(ficha ? "No se pudo consultar la versión publicada." :
                "No se pudo descargar o guardar el juego. Revisa la conexión y el espacio disponible.");
        }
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

    static Dictionary<string, object> Ficha(Stream entrada, long largo) {
        if (largo > MaximoFicha) throw new InvalidDataException("La ficha de publicación es demasiado grande.");
        using (var memoria = new MemoryStream()) {
            int total = Copiar(entrada, memoria, MaximoFicha, null);
            if (largo >= 0 && largo != total) throw new InvalidDataException("La ficha de publicación está incompleta.");
            try {
                var lector = new JavaScriptSerializer { MaxJsonLength = MaximoFicha, RecursionLimit = 32 };
                return lector.DeserializeObject(new UTF8Encoding(false, true).GetString(memoria.ToArray())) as Dictionary<string, object>;
            } catch (Exception) {
                throw new InvalidDataException("No se pudo leer la ficha de publicación.");
            }
        }
    }

    static object Dato(Dictionary<string, object> ficha, string clave) {
        object valor;
        return ficha != null && ficha.TryGetValue(clave, out valor) ? valor : null;
    }

    public static void Descargar(string version, string archivoTemporal) {
        if (!Valida(version)) throw new ArgumentException("La versión solicitada no es válida.");
        string tag = "v" + version;
        string nombre = "Taller-Santiago-" + tag + ".html";
        ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
        Dictionary<string, object> ficha = null;
        Solicitar("https://api.github.com/repos/" + Repositorio + "/releases/tags/" + tag, true,
            (entrada, largo) => { ficha = Ficha(entrada, largo); });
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
        Solicitar("https://github.com/" + Repositorio + "/releases/download/" + tag + "/" + nombre, false,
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
