#!/bin/bash
# ==============================================================================
# SCRIPT DE DEPLOY PARA GOOGLE CLOUD RUN
# Autor: Gemini Agent
# Data: 22 de Novembro de 2025
#
# Este script automatiza o build e deploy da aplicação NatPropTech
# para o Google Cloud Run.
# ==============================================================================

set -e # Encerra o script se um comando falhar

# --- CONFIGURAÇÕES - EDITE ESTAS VARIÁVEIS ---

# ID do seu projeto no Google Cloud. Ex: "meu-projeto-teste-google"
PROJECT_ID="steel-binder-435102-m6"

# Nome do serviço no Cloud Run. Ex: "natproptech-api"
SERVICE_NAME="natproptech-swarm-system"

# Região para o deploy. Ex: "us-central1"
REGION="us-central1"

# --- FIM DAS CONFIGURAÇÕES ---

# Nome da imagem Docker a ser criada
IMAGE_NAME="${REGION}-docker.pkg.dev/${PROJECT_ID}/natproptech-repo/${SERVICE_NAME}:latest"

# Cores para o output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # Sem Cor

echo -e "${BLUE}🚀 Iniciando deploy da aplicação NatPropTech para o Cloud Run...${NC}"
echo "----------------------------------------------------------------"

# 1. Configurar o projeto gcloud
echo -e "${YELLOW}1/5: Configurando projeto gcloud para '${PROJECT_ID}'...${NC}"
gcloud config set project ${PROJECT_ID}
echo -e "${GREEN}Projeto configurado com sucesso.${NC}\n"

# 2. Ativar APIs necessárias
echo -e "${YELLOW}2/5: Ativando APIs necessárias (Cloud Build, Artifact Registry, Cloud Run)...${NC}"
gcloud services enable cloudbuild.googleapis.com \
                       artifactregistry.googleapis.com \
                       run.googleapis.com
echo -e "${GREEN}APIs ativadas com sucesso.${NC}\n"

# 3. Criar repositório no Artifact Registry (se não existir)
echo -e "${YELLOW}3/5: Verificando/Criando repositório Docker no Artifact Registry...${NC}"
if ! gcloud artifacts repositories describe natproptech-repo --location=${REGION} &>/dev/null; then
  echo "Criando repositório 'natproptech-repo' ભા"
  gcloud artifacts repositories create natproptech-repo \
    --repository-format=docker \
    --location=${REGION} \
    --description="Repositório para a aplicação NatPropTech"
  echo -e "${GREEN}Repositório criado com sucesso.${NC}"
else
  echo -e "${GREEN}Repositório 'natproptech-repo' já existe.${NC}"
fi
echo ""

# 4. Enviar o código para o Cloud Build para criar a imagem Docker
echo -e "${YELLOW}4/5: Construindo a imagem Docker com o Cloud Build...${NC}"
echo "Isso pode levar alguns minutos..."
gcloud builds submit --region=${REGION} --tag ${IMAGE_NAME}
echo -e "${GREEN}Imagem Docker construída e enviada para o Artifact Registry com sucesso.${NC}\n"

# 5. Fazer o deploy da imagem no Cloud Run
echo -e "${YELLOW}5/5: Implantando o serviço no Cloud Run...${NC}"
gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE_NAME} \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --max-instances=1 \
  --project=${PROJECT_ID}

SERVICE_URL=$(gcloud run services describe ${SERVICE_NAME} --platform managed --region ${REGION} --format 'value(status.url)')

echo "----------------------------------------------------------------"
echo -e "${GREEN}🎉 DEPLOY CONCLUÍDO COM SUCESSO! 🎉${NC}"
echo
echo -e "Sua aplicação NatPropTech está disponível em:"
echo -e "${BLUE}${SERVICE_URL}${NC}"
echo
echo -e "Para acessar o dashboard, use:"
echo -e "${BLUE}${SERVICE_URL}/dashboard${NC}"
echo
echo -e "${YELLOW}IMPORTANTE:${NC} O sistema está configurado para rodar com no máximo 1 instância (--max-instances=1) para manter a integridade do estado do Swarm Intelligence."
echo "----------------------------------------------------------------"
