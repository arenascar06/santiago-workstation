using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;

[assembly: AssemblyTitle("Instalar El taller de los inventos de Santiago")]

static class Taller {
    const string Titulo = "El taller de los inventos de Santiago";
    const string Nombre = "Taller de Santiago";
    static string Carpeta(Environment.SpecialFolder tipo) {
        return Environment.GetFolderPath(tipo);
    }
    static readonly string Raiz = Path.Combine(Carpeta(Environment.SpecialFolder.LocalApplicationData), "TallerSantiago");
    static string destino = Path.Combine(Raiz, "Juego");
    static string perfil = Path.Combine(Raiz, "Partida");
    static string escritorio = Carpeta(Environment.SpecialFolder.DesktopDirectory);
    static string inicio = Carpeta(Environment.SpecialFolder.Programs);
    static string Pagina { get { return Path.Combine(destino, "Santiago.html"); } }
    static string Lanzador { get { return Path.Combine(destino, "TallerSantiago.exe"); } }
    static string Icono { get { return Path.Combine(destino, "Taller.ico"); } }
    static string Enlace(string carpeta) { return Path.Combine(carpeta, Nombre + ".lnk"); }
    static string Argumentos() {
        return "--app=\"" + new Uri(Pagina).AbsoluteUri + "\" --user-data-dir=\"" + perfil +
            "\" --no-first-run --no-default-browser-check --autoplay-policy=no-user-gesture-required --start-maximized";
    }
    static void Acceso(string carpeta, bool quitar, bool validar=false) {
        string archivo = Enlace(carpeta);
        if (quitar && !File.Exists(archivo)) return;
        Directory.CreateDirectory(carpeta);
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        dynamic enlace = shell.CreateShortcut(archivo);
        try {
            bool propio = String.Equals(enlace.TargetPath,Lanzador,StringComparison.OrdinalIgnoreCase) && enlace.Arguments=="";
            bool anterior = String.Equals(enlace.Arguments,Argumentos(),StringComparison.Ordinal)
                && String.Equals(Path.GetFileName(enlace.TargetPath),"msedge.exe",StringComparison.OrdinalIgnoreCase);
            if (File.Exists(archivo) && !propio && !anterior) {
                if (quitar) return;
                throw new IOException("Ya hay otro acceso con este nombre. Renómbralo antes de continuar.\n" + archivo);
            }
            if (quitar) { File.Delete(archivo); return; }
            if (validar) return;
            enlace.TargetPath = Lanzador;
            enlace.WorkingDirectory = destino;
            enlace.Arguments = "";
            enlace.IconLocation = Icono + ",0";
            enlace.Description = Titulo;
            enlace.Save();
            if (!File.Exists(archivo)) throw new IOException("No se pudo crear el acceso directo.");
        } finally {
            Marshal.FinalReleaseComObject(enlace);
            Marshal.FinalReleaseComObject(shell);
        }
    }
    static void Extraer(string recurso, string archivo) {
        string temporal = archivo + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try {
            using (Stream datos = Assembly.GetExecutingAssembly().GetManifestResourceStream(recurso))
            using (Stream salida = File.Open(temporal, FileMode.CreateNew, FileAccess.Write))
            using (Stream contenido = recurso == "juego" ? new GZipStream(datos, CompressionMode.Decompress) : datos)
                contenido.CopyTo(salida);
            if (File.Exists(archivo)) File.Replace(temporal, archivo, null);
            else File.Move(temporal, archivo);
        } finally {
            File.Delete(temporal);
        }
    }
    static void Instalar() {
        Equipo.Edge();
        Acceso(escritorio,false,true);
        Acceso(inicio,false,true);
        Directory.CreateDirectory(destino);
        Extraer("arranque", Lanzador);
        Extraer("juego", Pagina);
        Extraer("icono", Icono);
        File.Delete(Pagina+".pendiente");
        File.Delete(Pagina+".anterior");
        Acceso(escritorio, false);
        Acceso(inicio, false);
    }
    static void Quitar() {
        File.Delete(Lanzador);
        Acceso(escritorio, true);
        Acceso(inicio, true);
        foreach (string sufijo in new[]{".pendiente",".anterior",".descarga"}) File.Delete(Pagina+sufijo);
        File.Delete(Pagina);
        File.Delete(Icono);
        if (Directory.Exists(destino) && Directory.GetFileSystemEntries(destino).Length == 0)
            Directory.Delete(destino);
    }
    static void Mostrar() {
        bool instalado = File.Exists(Pagina);
        using (Form ventana = new Form()) {
            ventana.Text = Titulo;
            ventana.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            ventana.StartPosition = FormStartPosition.CenterScreen;
            ventana.FormBorderStyle = FormBorderStyle.FixedDialog;
            ventana.MaximizeBox = ventana.MinimizeBox = false;
            ventana.AutoScaleMode = AutoScaleMode.Dpi;
            ventana.AutoScaleDimensions = new SizeF(96,96);
            ventana.ClientSize = new Size(550,270);
            ventana.BackColor = Color.FromArgb(15,39,54);
            ventana.ForeColor = Color.FloralWhite;
            ventana.Font = new Font("Segoe UI", 11);
            ventana.Controls.Add(new PictureBox { Left=22, Top=24, Width=90, Height=90, SizeMode=PictureBoxSizeMode.Zoom,
                Image=new Icon(Assembly.GetExecutingAssembly().GetManifestResourceStream("icono")).ToBitmap() });
            ventana.Controls.Add(new Label { Left=130, Top=20, Width=400, Height=40, Text="Taller de Santiago", ForeColor=Color.FromArgb(255,197,92), Font=new Font("Segoe UI",19,FontStyle.Bold) });
            var linea = new Label { Left=132, Top=68, Width=395, Height=80,
                Text="Juega sin conexión. Tendrás un acceso directo en el escritorio y en Inicio. Tu partida se guarda en este equipo." };
            ventana.Controls.Add(linea);
            var jugar = new CheckBox { Left=24, Top=154, Width=480, Height=30, Text="Abrir el taller al terminar", Checked=true };
            ventana.Controls.Add(jugar);
            var instalar = new Button { Left=364, Top=202, Width=160, Height=45, Text=instalado ? "Actualizar" : "Instalar",
                FlatStyle=FlatStyle.Flat, BackColor=Color.FromArgb(255,197,92), ForeColor=ventana.BackColor };
            var quitar = new Button { Left=24, Top=202, Width=145, Height=45, Text="Desinstalar", Visible=instalado, FlatStyle=FlatStyle.Flat };
            var salir = new Button { Left=215, Top=202, Width=138, Height=45, Text="Cancelar", FlatStyle=FlatStyle.Flat, DialogResult=DialogResult.Cancel };
            ventana.Controls.AddRange(new Control[] { instalar, quitar, salir });
            ventana.AcceptButton = instalar;
            ventana.CancelButton = salir;
            instalar.Click += delegate {
                instalar.Enabled = salir.Enabled = quitar.Enabled = false;
                linea.Text = "Preparando las máquinas del taller…";
                ventana.Refresh();
                try {
                    Instalar();
                    if (jugar.Checked) Process.Start(Lanzador);
                    else MessageBox.Show("¡Todo listo! Abre Taller de Santiago desde el escritorio.", Titulo);
                    ventana.Close();
                } catch (Exception ex) {
                    linea.Text = "Cierra el juego y vuelve a intentarlo.";
                    MessageBox.Show(ex.Message, Titulo, MessageBoxButtons.OK, MessageBoxIcon.Error);
                    instalar.Enabled = salir.Enabled = quitar.Enabled = true;
                }
            };
            quitar.Click += delegate {
                if (MessageBox.Show("¿Quieres quitar el juego y los accesos directos? Se conservará tu partida.",
                    Titulo, MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
                try { Quitar(); ventana.Close(); }
                catch (Exception ex) { MessageBox.Show(ex.Message, Titulo); }
            };
            Application.Run(ventana);
        }
    }
    [STAThread]
    static int Main(string[] args) {
#if ENSAYO
        // El ejecutable de pruebas trabaja exclusivamente en la carpeta temporal creada por la prueba.
        string dir = Path.GetFullPath(args[0]);
        if (!dir.StartsWith(Path.Combine(Path.GetTempPath(),"taller-prueba-"), StringComparison.OrdinalIgnoreCase)) return 1;
        destino = Path.Combine(dir, "Juego");
        perfil = Path.Combine(dir, "Partida");
        escritorio = Path.Combine(dir, "Escritorio");
        inicio = Path.Combine(dir, "Inicio");
        if (args[1]=="quitar") Quitar();
        else {
            Instalar();
            dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
            foreach (string lugar in new[] {escritorio,inicio}) {
                dynamic acceso = shell.CreateShortcut(Enlace(lugar));
                if (acceso.Arguments!="" || !String.Equals(acceso.TargetPath,Lanzador,StringComparison.OrdinalIgnoreCase)
                    || !acceso.IconLocation.StartsWith(Icono)) return 2;
            }
        }
#else
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Mostrar();
#endif
        return 0;
    }
}
