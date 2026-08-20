Option Explicit

Dim command, exitCode, nodePath, powerShellPath, runnerPath, shell

If WScript.Arguments.Count <> 3 Then
    WScript.Quit 2
End If

runnerPath = WScript.Arguments(0)
powerShellPath = WScript.Arguments(1)
nodePath = WScript.Arguments(2)
Set shell = CreateObject("WScript.Shell")
command = Chr(34) & powerShellPath & Chr(34) & " -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File " & Chr(34) & runnerPath & Chr(34) & " -NodePath " & Chr(34) & nodePath & Chr(34)
exitCode = shell.Run(command, 0, True)

WScript.Quit exitCode
