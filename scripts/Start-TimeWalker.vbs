Set WshShell = CreateObject("WScript.Shell")
root = "C:\Users\SHIKIMORI\Desktop\TimeWalker"
bat = root & "\scripts\start-timewalker.bat"
WshShell.CurrentDirectory = root
WshShell.Run "cmd /c """ & bat & """", 1, True
