# APK Android

O fluxo `.github/workflows/main.yml` corre no push para `main` e produz o artefacto `saber-ao-apk` se os testes e a compilação terminarem com sucesso. Não gera uma chave a cada execução.

Antes da primeira compilação automática:

1. Confirme no EAS o proprietário, o ID do projecto em `app.json` e o pacote `com.dskilushang.saberao`.
2. Use `eas credentials -p android` com a conta autorizada para verificar a chave remota do perfil `preview`. Para actualizar uma instalação existente, importe a chave original e confirme a impressão digital do certificado antes de distribuir o APK. Uma chave diferente não permite a actualização directa. Guarde uma cópia de segurança segura.
3. Configure `EXPO_TOKEN` nos segredos do GitHub Actions. Nunca adicione credenciais ao repositório.
4. Confirme a versão e incremente o `android.versionCode` antes de publicar uma actualização.

Para compilar localmente num ambiente com o SDK Android, Java 17 e EAS CLI autenticado: `eas build -p android --profile preview --local`. A exportação JavaScript com `npx expo export --platform android` não gera um APK nem valida a assinatura.
