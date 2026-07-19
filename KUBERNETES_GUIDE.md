# Kubernetes Deployment Rehberi

Bu rehberde, Azure DevOps pipeline'larını Kubernetes ortamına deploy etme adımları anlatılmıştır.

## 📋 İçindekiler

1. [Docker Image Oluşturma](#docker-image-oluşturma)
2. [Kubernetes Kurulumu](#kubernetes-kurulumu)
3. [Azure DevOps Konfigürasyonu](#azure-devops-konfigürasyonu)
4. [Pipeline Akışı](#pipeline-akışı)
5. [Deployment Stratejileri](#deployment-stratejileri)
6. [Troubleshooting](#troubleshooting)

---

## 🐳 Docker Image Oluşturma

### Dockerfile Yapısı

```dockerfile
# Stage 1: Build
FROM node:18-alpine AS builder

# Stage 2: Runtime
FROM node:18-alpine

EXPOSE 3000
CMD ["node", "src/index.js"]
```

### Multi-stage Build Nedir?

**Builder stage:**
- Dependencies yüklenir
- Kaynak kodlar kopyalanır
- Compile edilen dosyalar hazırlanır

**Runtime stage:**
- Sadece gerekli dosyalar kopyalanır
- Final image daha küçük (300MB → 50MB)
- Security daha iyi (build araçları yok)

### Healthcheck

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000', ...)"
```

**Ne yapıyor?**
- Her 30 saniyede bir health check yapılır
- Pod sağlıksızsa Kubernetes otomatik restart eder

---

## ☸️ Kubernetes Kurulumu

### Deployment Manifest'i Açıklaması

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-deployment
spec:
  replicas: 3  # 3 pod çalıştır
```

**Replicas Nedir?**
- Uygulamanın kaç kopyasının çalıştırılacağı
- 3 replicas = 3 pod, load balanced

### Service

```yaml
apiVersion: v1
kind: Service
metadata:
  name: app-service
spec:
  type: LoadBalancer  # External IP ile erişilebilir
  ports:
  - port: 80          # External port
    targetPort: 3000  # Pod port
```

**Service Nedir?**
- Pod'lara erişim noktası
- Load balancer gibi çalışır
- Pod'lar restart olsa bile URL aynı kalır

### ConfigMap

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  NODE_ENV: "production"
  LOG_LEVEL: "warn"
```

**ConfigMap Nedir?**
- Ortama özgü konfigürasyon
- Pod'a environment variable olarak verilir
- Dockerfile değiştirilmeden farklı konfigürasyonlar

### HorizontalPodAutoscaler

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        averageUtilization: 70
```

**Otomatik Scaling Nedir?**
- CPU 70% aşarsa replicas artır
- CPU 30% altına düşerse replicas azalt
- Minimum 2, Maximum 10 pod

---

## 🔧 Azure DevOps Konfigürasyonu

### 1. Docker Registry Connection

Azure DevOps'te:

```
Project Settings → Service Connections → New Service Connection
  → Docker Registry
  → Docker Hub (veya Azure Container Registry)
  → Username: YOUR_USERNAME
  → Password: YOUR_PASSWORD
  → Connection name: docker-registry-connection
```

**Veya Azure Container Registry (ACR):**

```
Container Registry: YOUR_ACR.azurecr.io
```

### 2. Kubernetes Connection

Azure DevOps'te:

```
Project Settings → Service Connections → New Service Connection
  → Kubernetes
  → Azure Subscription
  → Cluster: YOUR_K8S_CLUSTER
  → Namespace: release-artifact-demo
  → Connection name: k8s-prod-connection
```

### 3. Environment Setup

Azure DevOps'te:

```
Environments → Create environment
  → Name: K8s-Production
  → Resource: Kubernetes namespace
  → Service connection: k8s-prod-connection
  → Namespace: release-artifact-demo
```

**Her environment için repeat et:**
- K8s-Development
- K8s-Staging
- K8s-Production

### 4. Approvals

Azure DevOps'te:

```
Environment → Approvals and checks
  → Add approval
  → Approvers: [YOUR_TEAM]
  → Timeout: 30 days
```

---

## 📊 Pipeline Akışı

```
1️⃣ GitHub'a CODE PUSH
   ↓
2️⃣ BUILD PIPELINE
   ├─ npm install
   ├─ npm test
   └─ Docker image oluştur ve yayınla
      (docker.io/release-artifact-demo:123)
   ↓
3️⃣ RELEASE PIPELINE (K8s)
   ↓
4️⃣ K8s DEVELOPMENT (Otomatik)
   ├─ Image pull
   ├─ 3 pod başlat (Canary 25%)
   └─ Health check
   ↓
5️⃣ K8s STAGING (Onay Gerekli ⏸️)
   ├─ Image pull
   ├─ 3 pod başlat (Canary 50%)
   ├─ Smoke tests
   └─ Metrics kontrol
   ↓
6️⃣ K8s PRODUCTION (Onay Gerekli ⏸️)
   ├─ Image pull
   ├─ 3 pod başlat (Blue-Green)
   ├─ Liveness & Readiness checks
   └─ Rollback hazırlık
```

---

## 🚀 Deployment Stratejileri

### 1. Canary Deployment

```yaml
strategy: 'canary'
percentage: 25
```

**Ne demek?**
- Yeni version'u %25'ine deploy et
- %75'i eski version'da kalır
- Hata yoksa %50'ye, sonra %100'e çık

**Avantajları:**
- Risk minimal
- Sorun olursa rollback hızlı

### 2. Blue-Green Deployment

```yaml
strategy: 'blue-green'
```

**Ne demek?**
- Blue: Şu anki production (eski version)
- Green: Yeni kurulacak version
- Tamamlandığında switch yap

**Avantajları:**
- Zero downtime
- Instant rollback
- Full test sonrası switch

### 3. Rolling Update

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
```

**Ne demek?**
- Pod'ları birer birer güncelle
- Hiç pod çıkık kalma
- Sürekli hizmet

---

## 🔍 Kubernetes Komutları

### Pod'ları Görüntüle

```bash
kubectl get pods -n release-artifact-demo

# Çıktı:
NAME                              READY   STATUS
app-deployment-5d4f7b8c9-abc12    1/1     Running
app-deployment-5d4f7b8c9-def45    1/1     Running
app-deployment-5d4f7b8c9-ghi78    1/1     Running
```

### Logs Görüntüle

```bash
kubectl logs -f deployment/app-deployment -n release-artifact-demo

# Son 100 satır
kubectl logs --tail=100 deployment/app-deployment -n release-artifact-demo
```

### Deployment Status

```bash
kubectl rollout status deployment/app-deployment -n release-artifact-demo

# Geçmiş
kubectl rollout history deployment/app-deployment -n release-artifact-demo
```

### Rollback

```bash
# Önceki versiyona geri dön
kubectl rollout undo deployment/app-deployment -n release-artifact-demo

# Belirli versiyona geri dön
kubectl rollout undo deployment/app-deployment \
  --to-revision=5 \
  -n release-artifact-demo
```

### Port Forward

```bash
# Local 8080'den pod 3000'e
kubectl port-forward svc/app-service 8080:80 -n release-artifact-demo

# Browser: http://localhost:8080
```

### Shell Erişimi

```bash
POD=$(kubectl get pods -n release-artifact-demo \
  -o jsonpath='{.items[0].metadata.name}')

kubectl exec -it $POD -n release-artifact-demo -- sh
```

---

## 🐛 Troubleshooting

### Pod Pending Durumunda

```bash
# Pod'un durumunu kontrol et
kubectl describe pod POD_NAME -n release-artifact-demo

# Olası sebepler:
# - İmage pull error (registry credentials yok)
# - Resource yok (CPU/Memory)
# - Node yok
```

### Image Pull Error

```bash
# Image registry secret kontrol
kubectl get secrets -n release-artifact-demo

# Secret oluştur (eğer yoksa)
kubectl create secret docker-registry docker-registry-secret \
  --docker-server=docker.io \
  --docker-username=USERNAME \
  --docker-password=PASSWORD \
  -n release-artifact-demo
```

### Pod Crash Looping

```bash
# Pod'un log'unu kontrol et
kubectl logs POD_NAME -n release-artifact-demo --previous

# Olası sebepler:
# - Application error
# - Missing dependencies
# - Environment variable eksik
```

### Service External IP Pending

```bash
# LoadBalancer IP'sini bekle
kubectl get svc app-service -n release-artifact-demo -w

# Eğer IP atanmıyorsa:
# - Load Balancer provider'ı yoksa (local k8s)
# - NodePort olarak değiştir
```

---

## 📝 Checklist

Deployment'tan önce:

- [ ] Docker image başarıyla build ve push edildi
- [ ] Kubernetes cluster erişilebilir
- [ ] Service connections Azure DevOps'te configure edildi
- [ ] Environments oluşturuldu
- [ ] Approvals setup edildi
- [ ] ConfigMap'ler hazırlandı
- [ ] Resource limits belirtildi
- [ ] Health checks tanımlandı
- [ ] Backup alındı (Production)
- [ ] Rollback planı hazırlandı

---

## 🎯 İleri Seviye

### Istio Service Mesh

```yaml
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: app
spec:
  hosts:
  - app
  http:
  - match:
    - headers:
        user-agent:
          regex: ".*Chrome.*"
    route:
    - destination:
        host: app
        subset: v1
      weight: 90
    - destination:
        host: app
        subset: v2
      weight: 10
```

### Prometheus Monitoring

```yaml
servicemonitor:
  enabled: true
  interval: 30s
```

### Sealed Secrets

```bash
kubectl apply -f https://github.com/bitnami-labs/sealed-secrets/releases/download/v0.18.0/controller.yaml
```

---

Başka soru varsa sorabilirsin! 🚀
