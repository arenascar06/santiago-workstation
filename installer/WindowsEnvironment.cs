using System;
using System.IO;

static class WindowsEnvironment {
    public static string Edge() {
        foreach (var folder in new[] { Environment.SpecialFolder.ProgramFilesX86,
                Environment.SpecialFolder.ProgramFiles, Environment.SpecialFolder.LocalApplicationData }) {
            string exe = Path.Combine(Environment.GetFolderPath(folder), @"Microsoft\Edge\Application\msedge.exe");
            if (File.Exists(exe)) return exe;
        }
        throw new InvalidOperationException("Instala Microsoft Edge y vuelve a abrir este instalador.");
    }
}
