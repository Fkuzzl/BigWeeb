Option Explicit

Dim command, exitCode, runnerPath, shell

If WScript.Arguments.Count <> 1 Then
    WScript.Quit 2
End If

runnerPath = WScript.Arguments(0)
Set shell = CreateObject("WScript.Shell")
command = "powershell.exe -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File " & Chr(34) & runnerPath & Chr(34)
exitCode = shell.Run(command, 0, True)

WScript.Quit exitCode
