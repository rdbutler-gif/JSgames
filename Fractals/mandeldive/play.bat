@echo off
cd /d "%~dp0"
start "" http://localhost:8377/
node serve.mjs
