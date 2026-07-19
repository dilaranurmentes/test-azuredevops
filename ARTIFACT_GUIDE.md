# Azure DevOps Artifact Rehberi

Bu rehber, Azure DevOps'te artifact mantığını adım adım açıklamaktadır.

## 1. BUILD PIPELINE - ARTIFACT OLUŞTURMA

### Build Pipeline Akışı

```
Code Push
    ↓
Build Pipeline Trigger
    ↓
Dependencies Install (npm install)
    ↓
Build (npm run build)
    ↓
Tests (npm run test)
    ↓
Package (npm run package)
    ↓
Publish Artifact (PublishBuildArtifacts)
    ↓
Artifact Repository'de Depolama
```

### PublishBuildArtifacts Task'ı

```yaml
- task: PublishBuildArtifacts@1
  inputs:
    pathToPublish: 'dist'              # Yayınlanacak klasör
    artifactName: 'app-artifact'       # Artifact adı
    publishLocation: 'Container'       # Azure Artifacts'e kaydet
```

**Çıktı:**
- Artifact Name: `app-artifact`
- Build ID'ye bağlı olarak depolanır
- Erişim: `Build.BuildId` ile referans alınabilir

---

## 2. RELEASE PIPELINE - ARTIFACT KULLANMA

### Release Pipeline Akışı

```
Build Tamamlandı
    ↓
Release Pipeline Trigger (Auto/Manual)
    ↓
Download Artifact from Build
    ↓
┌─────────────────────────────┐
│ DEVELOPMENT (Otomatik)      │ → Deploy Dev
└─────────────────────────────┘
           ↓
┌─────────────────────────────┐
│ STAGING (Onay Gerekli)      │ → Deploy Staging → Tests
└─────────────────────────────┘
           ↓
┌─────────────────────────────┐
│ PRODUCTION (Onay Gerekli)   │ → Deploy Prod
└─────────────────────────────┘
```

### DownloadBuildArtifacts Task'ı

```yaml
- task: DownloadBuildArtifacts@0
  inputs:
    buildType: 'specific'                    # Belirli bir build'den indir
    project: '$(System.TeamProject)'         # Proje
    buildVersionToDownload: 'latest'         # En son build
    artifactName: 'app-artifact'             # Artifact adı
    downloadPath: '$(Pipeline.Workspace)'    # İndir yeri
```

---

## 3. ENVIRONMENT VE APPROVALS

### Environment Tanımı

Her ortam için approval (onay) kuralları tanımlanabilir:

1. **Development** - Onay yok, otomatik deploy
2. **Staging** - Deploy öncesi onay gerekli, smoke tests çalıştırılır
3. **Production** - Deploy öncesi ve sonrası onay gerekli

### Pre-deployment ve Post-deployment

```yaml
preDeployment:          # Deploy öncesi kontroller
  steps: [...]
  
deploy:                 # Asıl deploy
  steps: [...]
  
postDeployment:         # Deploy sonrası kontroller
  steps: [...]
```

---

## 4. ARTIFACT'İN YAPISI

### dist/ Klasörü (Artifact)

```
dist/
├── index.js            # Derlenen ana dosya
├── config.js           # Konfigürasyon
├── app.js              # Uygulama mantığı
└── package.json        # Bağımlılıklar
```

Bu dosyalar her ortama aynı şekilde deploy edilir.

---

## 5. ORTAMA ÖZGÜ AYARLAR

Her ortama farklı `.env` dosyası oluşturulur:

### Development
```
NODE_ENV=development
DATABASE=localhost:5432/app_dev
API_URL=http://localhost:3000
```

### Staging
```
NODE_ENV=staging
DATABASE=staging-db:5432/app_staging
API_URL=https://staging-api.example.com
LOG_LEVEL=info
```

### Production
```
NODE_ENV=production
DATABASE=prod-db:5432/app_prod
API_URL=https://api.example.com
LOG_LEVEL=warn
```

---

## 6. ROLLBACK SENARYOSU

Eğer production deployment başarısız olursa:

1. Previous Build'i seçin
2. Release pipeline'ı tekrar çalıştırın
3. Daha önceki artifact kullanılır
4. Sistem önceki sürüme geri döner

---

## 7. ARTIFACT RETENTION

Artifact'ler belirli bir süre boyunca depolanır:

- **Default**: Son 30 gün
- **Custom**: Ayarlardan değiştirilebilir
- **Eski Artifact'ler**: Otomatik silinir

---

## 8. BEST PRACTICES

### ✅ Yapılması Gerekenler

1. **Versioning**: Her build için benzersiz versiyon numarası
   ```yaml
   buildId: $(Build.BuildId)
   buildNumber: $(Build.BuildNumber)
   ```

2. **Artifact Naming**: Anlamlı isimler kullanın
   ```yaml
   artifactName: 'app-$(Build.BuildNumber)-artifact'
   ```

3. **Artifact Validation**: İndirdikten sonra doğrulayın
   ```bash
   ls -la
   checksum -v artifact.zip
   ```

4. **Environment Variables**: Ortama özgü ayarları pipeline'da tanımlayın
5. **Approvals**: Critical ortamlarda onay mekanizması kullanın
6. **Logging**: Her deployment adımını logla

### ❌ Yapılmaması Gerekenler

1. Artifact'i manuel olarak deploy etmeyin
2. Farklı versiyonları karıştırmayın
3. Production artifact'ini geliştirme sırasında değiştirmeyin
4. Artifact'i sikmeden kontrol etmeden deploy etmeyin

---

## 9. AZURE DEVOPS DASHBOARD

### Release Dashboard Görüntüleme

```
Pipelines → Releases
    ↓
Release geçmişini görebilirsiniz
    ↓
Her stage'ın durumunu izleyebilirsiniz
    ↓
Logs ve artifact bilgisini görebilirsiniz
```

---

## 10. SORUN GIDERME

### Artifact İndirilmedi
```
❌ DownloadBuildArtifacts başarısız oldu
→ Build ID'nin doğru olduğunu kontrol edin
→ Artifact repository'nin kullanılabilir olduğunu kontrol edin
→ Permissions'ı kontrol edin
```

### Deploy Başarısız Oldu
```
❌ Environment'a bağlanılamadı
→ Connection string'i kontrol edin
→ Network ayarlarını kontrol edin
→ Pre-deployment kontrolleri gözden geçirin
```

### Yanlış Artifact Deploy Edildi
```
❌ Eski versiyon deploy edildi
→ buildVersionToDownload: 'latest' olduğunu kontrol edin
→ Build numarasını doğru tanımlayın
→ Artifact adının doğru olduğunu kontrol edin
```

---

## Özet

| Adım | İşlem | Output |
|------|-------|--------|
| 1 | Build Pipeline çalışır | Artifact oluşturulur |
| 2 | Release Pipeline trigger | Build artifact indirilir |
| 3 | Development Deploy | Dev'e otomatik deploy |
| 4 | Staging Deploy | Onay sonrası Staging'e deploy |
| 5 | Production Deploy | Onay sonrası Prod'a deploy |

Bu proje ile artifact mantığını tam olarak anlayabilirsiniz! 🚀
