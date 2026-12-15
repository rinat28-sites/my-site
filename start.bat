@echo off
set HTTP_PROXY=http://127.0.0.1:12334
set HTTPS_PROXY=http://127.0.0.1:12334
set ANTHROPIC_BASE_URL=https://api.kie.ai/anthropic
set ANTHROPIC_AUTH_TOKEN=854f2bed6c0d2875da9078b6122c557f
set KIE_API_KEY=854f2bed6c0d2875da9078b6122c557f
echo Настройки применены! Запускаю Claude...
claude
pause