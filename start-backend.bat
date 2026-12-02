@echo off
title TransTrack Backend Services (Port 8080)
cd /d "%~dp0"

if exist "%JAVA_HOME%\bin\java.exe" (
    "%JAVA_HOME%\bin\java.exe" -jar backend\target\backend-services.jar
    goto :end
)

for /d %%i in ("%USERPROFILE%\.vscode\extensions\redhat.java-*") do (
    for /d %%j in ("%%i\jre\*") do (
        if exist "%%j\bin\java.exe" (
            "%%j\bin\java.exe" -jar backend\target\backend-services.jar
            goto :end
        )
    )
)

java -jar backend\target\backend-services.jar

:end
pause