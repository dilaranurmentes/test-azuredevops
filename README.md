# Azure DevOps Release Artifact Demo

Bu proje, Azure DevOps'te **build artifact → release → Azure Web App** akışını öğrenmek için.

## Akış

1. **Build** (`azure-pipelines-build.yml`) → `app-artifact` üretir  
2. **Release** (`azure-pipelines-release.yml`) → artifact'i Dev / Staging / Prod Web App'e deploy eder

## Proje yapısı

```
release-artifact-demo/
├── src/
├── azure-pipelines-build.yml
├── azure-pipelines-release.yml
├── ARTIFACT_GUIDE.md
├── package.json
└── README.md
```

## Yerel test

```bash
npm install
npm run build
npm run package
npm run start:local
```

Detaylı artifact anlatımı: `ARTIFACT_GUIDE.md`
