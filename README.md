# Azure DevOps Release Artifact Demo

Bu proje, Azure DevOps'te **release artifact** mantığını öğrenmek için oluşturulmuş temel bir demoproje.

## Artifact Nedir?

**Artifact**, bir build işleminin çıktısıdır. Örneğin:
- Derlenmiş kod
- Paketlenmiş uygulama
- Konfigürasyon dosyaları
- Docker imajı
- Binary dosyalar

## Pipeline Akışı

### 1. Build Pipeline (azure-pipelines-build.yml)
- Kod derlenir
- Testler çalıştırılır
- Artifact oluşturulur ve yayınlanır

### 2. Release Pipeline (azure-pipelines-release.yml)
- Build pipelineinden artifact indirilir
- Test/Staging/Production ortamlarına deploy edilir

## Proje Yapısı

```
release-artifact-demo/
├── src/                           # Kaynak kodlar
│   ├── index.js
│   ├── config.js
│   └── app.js
├── azure-pipelines-build.yml      # Build pipeline
├── azure-pipelines-release.yml    # Release pipeline
├── package.json
└── README.md
```

## Temel Kavramlar

### 1. **Build Artifact**
Build sırasında oluşturulan ve depolanacak çıktılardır.

### 2. **Artifact Repository**
Artifactlerin depolandığı yerdir (Azure Artifacts, Docker Registry, vb).

### 3. **Release Stages**
- Development
- Staging
- Production

### 4. **Deployment Triggers**
Build tamamlandığında otomatik olarak release başlatılır.

## Nasıl Kullanılır?

### Yerel Olarak Test Etme
```bash
npm install
npm run build
npm run package
npm start
```

### Azure DevOps'e Push Etme
1. Azure DevOps'te yeni proje oluştur
2. Repo klonla
3. Kodları push et
4. Pipeline'ları setup et

## Pipeline Dosyaları

Detaylı açıklama için bkz:
- `azure-pipelines-build.yml` - Build adımları
- `azure-pipelines-release.yml` - Release adımları
