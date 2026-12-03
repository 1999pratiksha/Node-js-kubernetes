
pipeline {

    agent any
    options {
        disableConcurrentBuilds(abortPrevious: true)
        timestamps()
    }

    environment {
        DOCKER_IMAGE = 'naikpratiksha06/solvative-nodejs'
        IMAGE_TAG = "${BUILD_NUMBER}"
    }

    stages {

        stage('Git Checkout') {
            steps {
                echo 'Checking out source code from GitHub'
                checkout scm
            }
        }

        stage('Build') {
            steps {
                echo 'Building Node.js application'

                sh '''
                    docker run --rm \
                    -v "$WORKSPACE:/app" \
                    -w /app \
                    node:22-alpine \
                    npm ci
                '''
            }
        }

        stage('Test') {
            steps {
                echo 'Running Node.js tests'
                timeout(time: 3, unit: 'MINUTES') {
                sh '''
                    docker run --rm \
                    -v "$WORKSPACE:/app" \
                    -w /app \
                    node:22-alpine \
                    npm test
                '''
                }
            }
        }

        stage('Docker Build') {
            steps {
                echo 'Building Docker image'

                sh '''
                    docker build \
                    -t ${DOCKER_IMAGE}:${IMAGE_TAG} \
                    -t ${DOCKER_IMAGE}:latest .
                '''
            }
        }

        stage('Docker Push') {
            steps {

                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {

                    sh '''
                        echo "$DOCKER_PASS" | docker login \
                        -u "$DOCKER_USER" --password-stdin

                        docker push ${DOCKER_IMAGE}:${IMAGE_TAG}
                        docker push ${DOCKER_IMAGE}:latest

                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {

                withCredentials([
                    file(
                        credentialsId: 'k8s-kubeconfig',
                        variable: 'KUBECONFIG'
                    )
                ]) {

                    sh '''
                        kubectl create namespace solvative \
                        --dry-run=client -o yaml | kubectl apply -f -
                        
                        kubectl apply -n solvative \
                        -f k8s/deployment.yml

                        kubectl set image deployment/solvative-nodejs \
                        solvative-nodejs=${DOCKER_IMAGE}:${IMAGE_TAG} \
                        -n solvative

                        kubectl apply -n solvative \
                        -f k8s/service.yml

                        kubectl rollout status \
                        deployment/solvative-nodejs \
                        -n solvative \
                        --timeout=180s

                        kubectl get pods -n solvative -o wide

                        kubectl get svc -n solvative
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Application deployed to Kubernetes'
        }

        failure {
            echo 'FAILURE: Please check Jenkins console output'
        }

        always {
            sh 'docker image prune -f || true'
            cleanWs()
        }
    }
}
