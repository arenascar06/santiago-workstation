using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;

[assembly: AssemblyTitle("Instalar El taller de los inventos de Santiago")]

static class Installer {
    const string Title = "El taller de los inventos de Santiago";
    const string Name = "Taller de Santiago";
    static string GetFolder(Environment.SpecialFolder type) {
        return Environment.GetFolderPath(type);
    }
    static readonly string Root = Path.Combine(GetFolder(Environment.SpecialFolder.LocalApplicationData), "TallerSantiago");
    static string installDir = Path.Combine(Root, "Juego");
    static string profile = Path.Combine(Root, "Partida");
    static string desktop = GetFolder(Environment.SpecialFolder.DesktopDirectory);
    static string startMenu = GetFolder(Environment.SpecialFolder.Programs);
    static string GamePath { get { return Path.Combine(installDir, "Santiago.html"); } }
    static string LauncherPath { get { return Path.Combine(installDir, "TallerSantiago.exe"); } }
    static string IconPath { get { return Path.Combine(installDir, "Taller.ico"); } }
    static string ShortcutPath(string folder) { return Path.Combine(folder, Name + ".lnk"); }
    static string LegacyArguments() {
        return "--app=\"" + new Uri(GamePath).AbsoluteUri + "\" --user-data-dir=\"" + profile +
            "\" --no-first-run --no-default-browser-check --autoplay-policy=no-user-gesture-required --start-maximized";
    }
    static void UpdateShortcut(string folder, bool remove, bool validateOnly=false) {
        string filePath = ShortcutPath(folder);
        if (remove && !File.Exists(filePath)) return;
        Directory.CreateDirectory(folder);
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        dynamic shortcut = shell.CreateShortcut(filePath);
        try {
            bool owned = String.Equals(shortcut.TargetPath,LauncherPath,StringComparison.OrdinalIgnoreCase) && shortcut.Arguments=="";
            bool legacy = String.Equals(shortcut.Arguments,LegacyArguments(),StringComparison.Ordinal)
                && String.Equals(Path.GetFileName(shortcut.TargetPath),"msedge.exe",StringComparison.OrdinalIgnoreCase);
            if (File.Exists(filePath) && !owned && !legacy) {
                if (remove) return;
                throw new IOException("Ya hay otro acceso con este nombre. Renómbralo antes de continuar.\n" + filePath);
            }
            if (remove) { File.Delete(filePath); return; }
            if (validateOnly) return;
            shortcut.TargetPath = LauncherPath;
            shortcut.WorkingDirectory = installDir;
            shortcut.Arguments = "";
            shortcut.IconLocation = IconPath + ",0";
            shortcut.Description = Title;
            shortcut.Save();
            if (!File.Exists(filePath)) throw new IOException("No se pudo crear el acceso directo.");
        } finally {
            Marshal.FinalReleaseComObject(shortcut);
            Marshal.FinalReleaseComObject(shell);
        }
    }
    static void Extract(string resource, string filePath) {
        string tempFile = filePath + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try {
            using (Stream data = Assembly.GetExecutingAssembly().GetManifestResourceStream(resource))
            using (Stream output = File.Open(tempFile, FileMode.CreateNew, FileAccess.Write))
            using (Stream content = resource == "juego" ? new GZipStream(data, CompressionMode.Decompress) : data)
                content.CopyTo(output);
            if (File.Exists(filePath)) File.Replace(tempFile, filePath, null);
            else File.Move(tempFile, filePath);
        } finally {
            File.Delete(tempFile);
        }
    }
    static void Install() {
        WindowsEnvironment.Edge();
        UpdateShortcut(desktop,false,true);
        UpdateShortcut(startMenu,false,true);
        Directory.CreateDirectory(installDir);
        Extract("arranque", LauncherPath);
        Extract("juego", GamePath);
        Extract("icono", IconPath);
        File.Delete(GamePath+".pendiente");
        File.Delete(GamePath+".anterior");
        UpdateShortcut(desktop, false);
        UpdateShortcut(startMenu, false);
    }
    // Replacing a large existing game can take longer than extracting it.
    static Task InstallAsync() {
        return Task.Run((Action)Install);
    }
    static void Uninstall() {
        File.Delete(LauncherPath);
        UpdateShortcut(desktop, true);
        UpdateShortcut(startMenu, true);
        foreach (string suffix in new[]{".pendiente",".anterior",".descarga"}) File.Delete(GamePath+suffix);
        File.Delete(GamePath);
        File.Delete(IconPath);
        // An inaccessible diagnostic file should not prevent uninstalling the game.
        try { File.Delete(Path.Combine(installDir, "update-error.log")); }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
        if (Directory.Exists(installDir) && Directory.GetFileSystemEntries(installDir).Length == 0)
            Directory.Delete(installDir);
    }
    static void ShowInstaller() {
        bool installed = File.Exists(GamePath);
        using (Form window = new Form()) {
            window.Text = Title;
            window.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            window.StartPosition = FormStartPosition.CenterScreen;
            window.FormBorderStyle = FormBorderStyle.FixedDialog;
            window.MaximizeBox = window.MinimizeBox = false;
            window.AutoScaleMode = AutoScaleMode.Dpi;
            window.AutoScaleDimensions = new SizeF(96,96);
            window.ClientSize = new Size(550,270);
            window.BackColor = Color.FromArgb(15,39,54);
            window.ForeColor = Color.FloralWhite;
            window.Font = new Font("Segoe UI", 11);
            window.Controls.Add(new PictureBox { Left=22, Top=24, Width=90, Height=90, SizeMode=PictureBoxSizeMode.Zoom,
                Image=new Icon(Assembly.GetExecutingAssembly().GetManifestResourceStream("icono")).ToBitmap() });
            window.Controls.Add(new Label { Left=130, Top=20, Width=400, Height=40, Text="Taller de Santiago", ForeColor=Color.FromArgb(255,197,92), Font=new Font("Segoe UI",19,FontStyle.Bold) });
            var status = new Label { Left=132, Top=68, Width=395, Height=80,
                Text="Juega sin conexión. Tendrás un acceso directo en el escritorio y en Inicio. Tu partida se guarda en este equipo." };
            window.Controls.Add(status);
            var launchOnFinish = new CheckBox { Left=24, Top=154, Width=480, Height=30, Text="Abrir el taller al terminar", Checked=true };
            window.Controls.Add(launchOnFinish);
            var install = new Button { Left=364, Top=202, Width=160, Height=45, Text=installed ? "Actualizar" : "Instalar",
                FlatStyle=FlatStyle.Flat, BackColor=Color.FromArgb(255,197,92), ForeColor=window.BackColor };
            var remove = new Button { Left=24, Top=202, Width=145, Height=45, Text="Desinstalar", Visible=installed, FlatStyle=FlatStyle.Flat };
            var cancel = new Button { Left=215, Top=202, Width=138, Height=45, Text="Cancelar", FlatStyle=FlatStyle.Flat, DialogResult=DialogResult.Cancel };
            window.Controls.AddRange(new Control[] { install, remove, cancel });
            window.AcceptButton = install;
            window.CancelButton = cancel;
            var progress = new ProgressBar { Left=132, Top=131, Width=390, Height=12,
                Style=ProgressBarStyle.Marquee, Visible=false };
            window.Controls.Add(progress);
            progress.BringToFront();
            bool busy = false;
            window.FormClosing += (sender, e) => {
                if (busy && e.CloseReason == CloseReason.UserClosing) e.Cancel = true;
            };
            install.Click += async delegate {
                busy = progress.Visible = true;
                install.Enabled = cancel.Enabled = remove.Enabled = launchOnFinish.Enabled = false;
                status.Text = installed ? "Actualizando el taller… Espera un momento." : "Instalando el taller… Espera un momento.";
                try {
                    await InstallAsync();
                    busy = progress.Visible = false;
                    if (launchOnFinish.Checked) Process.Start(LauncherPath);
                    else MessageBox.Show("¡Todo listo! Abre Taller de Santiago desde el escritorio.", Title);
                    window.Close();
                } catch (Exception ex) {
                    busy = progress.Visible = false;
                    status.Text = "Cierra el juego y vuelve a intentarlo.";
                    MessageBox.Show(ex.Message, Title, MessageBoxButtons.OK, MessageBoxIcon.Error);
                    install.Enabled = cancel.Enabled = remove.Enabled = launchOnFinish.Enabled = true;
                }
            };
            remove.Click += delegate {
                if (MessageBox.Show("¿Quieres quitar el juego y los accesos directos? Se conservará tu partida.",
                    Title, MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
                try { Uninstall(); window.Close(); }
                catch (Exception ex) { MessageBox.Show(ex.Message, Title); }
            };
            Application.Run(window);
        }
    }
    [STAThread]
    static int Main(string[] args) {
#if TEST_BUILD
        // The test build operates exclusively in the test's temporary directory.
        string dir = Path.GetFullPath(args[0]);
        if (!dir.StartsWith(Path.Combine(Path.GetTempPath(),"workshop-test-"), StringComparison.OrdinalIgnoreCase)) return 1;
        installDir = Path.Combine(dir, "Juego");
        profile = Path.Combine(dir, "Partida");
        desktop = Path.Combine(dir, "Desktop");
        startMenu = Path.Combine(dir, "StartMenu");
        if (args[1]=="remove") Uninstall();
        else {
            InstallAsync().GetAwaiter().GetResult();
            dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
            foreach (string location in new[] {desktop,startMenu}) {
                dynamic shortcut = shell.CreateShortcut(ShortcutPath(location));
                if (shortcut.Arguments!="" || !String.Equals(shortcut.TargetPath,LauncherPath,StringComparison.OrdinalIgnoreCase)
                    || !shortcut.IconLocation.StartsWith(IconPath)) return 2;
            }
        }
#else
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        ShowInstaller();
#endif
        return 0;
    }
}
