// PARA EXECUTAR O ARQUIVO, RODE O COMANDO ABAIXO
// UV_THREADPOOL_SIZE=100 node thread.mjs 

import { execSync } from "child_process";
import * as crypto from "crypto";

// Função para contar threads (funciona em Linux/Ubuntu)
function getCurrentThreadCount(){
    try {
        // Retorna o total de threads (incluindo o thread principal)
        return parseInt(execSync(`ps -o nlwp --pid ${process.pid} | tail -n 1`).toString().trim());
    } catch (error) {
        console.error("Erro ao executar 'ps'. O comando pode não ser compatível com seu SO.");
        return 0;
    }
}

const requestedSize = process.env.UV_THREADPOOL_SIZE || 4;
console.log(`Pool Size Requisitado (UV_THREADPOOL_SIZE):`, requestedSize);

// O número de threads no início (principal + threads auxiliares)
const initialThreads = getCurrentThreadCount();
console.log(`Threads Iniciais (Event Loop + Auxiliares): ${initialThreads}`);
console.log('---');

// 1. Forçar o uso do Thread Pool com muitas tarefas
const NUM_TASKS = 1e5;

console.log(`Delegando ${NUM_TASKS} tarefas pesadas ao Thread Pool...`);

for (let i = 0; i < NUM_TASKS; i++) {
    // Essa é uma operação assíncrona pesada que usa o Thread Pool
    crypto.pbkdf2('password', 'salt', 100000, 64, 'sha512', (err, derivedKey) => {
        // console.log(`Task ${i} concluída.`);
        if (i === NUM_TASKS - 1) {
             console.log('\n---');
             console.log(`✅ Todas as tarefas concluídas. O pool deve estar vazio agora.`);
             console.log(`Threads Atuais (após o trabalho): ${getCurrentThreadCount()}`);
             clearInterval(checkInterval);
        }
    });
}

// 2. Verificar a contagem enquanto as tarefas estão em execução
const checkInterval = setInterval(() => {
    const currentThreads = getCurrentThreadCount();
    // Exibe o número de threads que *realmente* estão sendo usados
    console.log(`[${new Date().toLocaleTimeString()}] Threads Atuais: ${currentThreads}`);
    
}, 500);
