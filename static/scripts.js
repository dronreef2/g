let ws;
        
        function connectWebSocket() {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const wsUrl = `${protocol}//${window.location.host}/ws`;
            console.log(`Conectando ao WebSocket em: ${wsUrl}`);
            ws = new WebSocket(wsUrl);
            
            ws.onmessage = function(event) {
                const data = JSON.parse(event.data);
                if (data.type === 'swarm_update') {
                    updateDashboard(data.data);
                }
            };
            
            ws.onclose = function() {
                console.log('WebSocket desconectado. Tentando reconectar em 5 segundos...');
                setTimeout(connectWebSocket, 5000);
            };

            ws.onerror = function(err) {
                console.error('Erro no WebSocket:', err);
            };
        }
        
        function showTab(tabName) {
            // Hide all tab contents
            const tabs = document.querySelectorAll('.tab-content');
            tabs.forEach(tab => tab.classList.remove('active'));
            
            // Remove active class from all tabs
            const tabButtons = document.querySelectorAll('.tab');
            tabButtons.forEach(tab => tab.classList.remove('active'));
            
            // Show selected tab
            document.getElementById(tabName).classList.add('active');
            event.target.classList.add('active');
        }
        
        function updateDashboard(status) {
            document.getElementById('agents-count').textContent = status.swarm_size;
            document.getElementById('success-rate').textContent = (status.tasks.success_rate * 100).toFixed(1) + '%';
            document.getElementById('tasks-processed').textContent = status.tasks.processed;
            
            // Update agents list
            const agentsList = document.getElementById('agents-list');
            agentsList.innerHTML = '';
            
            Object.entries(status.agents).forEach(([agentId, agent]) => {
                const agentDiv = document.createElement('div');
                agentDiv.className = 'agent-item';
                agentDiv.innerHTML = `
                    <div>
                        <div class="agent-name">${agentId.split('_')[0]}</div>
                        <div class="agent-role">${agent.dna.role} (Gen ${agent.dna.generation})</div>
                    </div>
                    <div class="status-${agent.status === 'active' ? 'online' : 'busy'}">●</div>
                `;
                agentsList.appendChild(agentDiv);
            });
            
            // Update performance metrics
            document.getElementById('busy-agents').textContent = status.agents ? 
                Object.values(status.agents).filter(a => a.status === 'processing').length : 0;
            document.getElementById('queue-size').textContent = status.tasks.queue_size;
            document.getElementById('knowledge-entries').textContent = status.knowledge.collective_entries;
            document.getElementById('communications').textContent = status.knowledge.communications;
            document.getElementById('adaptations').textContent = status.knowledge.adaptations;
        }
        
        async function submitLeadQualification() {
            const data = {
                name: document.getElementById('lead-name').value,
                email: document.getElementById('lead-email').value,
                phone: document.getElementById('lead-phone').value,
                message: document.getElementById('lead-message').value,
                source: document.getElementById('lead-source').value
            };
            
            const result = await fetch('/api/lead-capture', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const task = await result.json();
            addTaskResult(task.task_id, 'Lead Qualification submitted');
        }
        
        async function submitSalesStrategy() {
            const data = {
                client_name: document.getElementById('sales-client').value,
                qualification_score: parseFloat(document.getElementById('sales-score').value),
                property_interest: document.getElementById('sales-property').value,
                budget: parseFloat(document.getElementById('sales-budget').value),
                timeline: document.getElementById('sales-timeline').value
            };
            
            const result = await fetch('/api/sales-strategy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const task = await result.json();
            addTaskResult(task.task_id, 'Sales Strategy submitted');
        }
        
        async function submitPropertyMatching() {
            const data = {
                client_name: document.getElementById('prop-client').value,
                email: document.getElementById('prop-email').value,
                budget_max: parseFloat(document.getElementById('prop-budget').value),
                bedrooms: parseInt(document.getElementById('prop-bedrooms').value),
                location_preference: document.getElementById('prop-location').value,
                timeline: '6 months'
            };
            
            const result = await fetch('/api/property-matching', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const task = await result.json();
            addTaskResult(task.task_id, 'Property Matching submitted');
        }
        
        async function submitAnalytics() {
            const data = {
                analysis_type: document.getElementById('analytics-type').value,
                period: document.getElementById('analytics-period').value,
                focus_metrics: document.getElementById('analytics-metrics').value.split(',').map(m => m.trim())
            };
            
            const result = await fetch('/api/analytics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const task = await result.json();
            addTaskResult(task.task_id, 'Analytics submitted');
        }
        
        function addTaskResult(taskId, description) {
            const resultsDiv = document.getElementById('task-results');
            const resultDiv = document.createElement('div');
            resultDiv.className = 'task-result';
            resultDiv.innerHTML = `
                <div style="padding: 10px; margin: 5px 0; background: #f7fafc; border-radius: 8px; border-left: 4px solid #667eea;">
                    <strong>${description}</strong><br>
                    Task ID: ${taskId}<br>
                    Status: <span style="color: #d69e2e;">Processando...</span>
                </div>
            `;
            resultsDiv.insertBefore(resultDiv, resultsDiv.firstChild);
            
            // Poll for result
            setTimeout(() => checkTaskStatus(taskId), 3000);
        }
        
        async function checkTaskStatus(taskId) {
            try {
                const response = await fetch(`/api/task/${taskId}`);
                const task = await response.json();
                
                const resultDivs = document.querySelectorAll('.task-result');
                resultDivs.forEach(div => {
                    if (div.innerHTML.includes(taskId)) {
                        if (task.status === 'completed') {
                            div.innerHTML = `
                                <div style="padding: 10px; margin: 5px 0; background: #f0fff4; border-radius: 8px; border-left: 4px solid #38a169;">
                                    <strong>Tarefa Concluída!</strong><br>
                                    Task ID: ${taskId}<br>
                                    Status: <span style="color: #38a169;">✅ Concluído</span><br>
                                    Tempo: ${task.execution_time?.toFixed(2)}s<br>
                                    <pre style="background: white; padding: 10px; margin-top: 10px; border-radius: 5px; font-size: 0.8em;">${JSON.stringify(task.result, null, 2)}</pre>
                                </div>
                            `;
                        } else if (task.status === 'failed') {
                            div.innerHTML = `
                                <div style="padding: 10px; margin: 5px 0; background: #fff5f5; border-radius: 8px; border-left: 4px solid #e53e3e;">
                                    <strong>Erro na Tarefa</strong><br>
                                    Task ID: ${taskId}<br>
                                    Status: <span style="color: #e53e3e;">❌ Falhou</span><br>
                                    Erro: ${task.result?.error || 'Erro desconhecido'}
                                </div>
                            `;
                        } else {
                            // Still processing, check again
                            setTimeout(() => checkTaskStatus(taskId), 5000);
                        }
                    }
                });
            } catch (error) {
                console.error('Erro ao verificar status:', error);
            }
        }
        
        // Initialize dashboard
        document.addEventListener('DOMContentLoaded', function() {
            connectWebSocket();
            
            // Load initial data
            fetch('/api/swarm-status')
                .then(response => response.json())
                .then(data => updateDashboard(data))
                .catch(error => console.error('Erro ao carregar dados:', error));
        });