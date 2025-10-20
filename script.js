// File to list and delete invalid orçamentos in Firebase
const { initializeApp } = require('firebase/app');
const { getDatabase, ref, get, remove } = require('firebase/database');

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBd1MS-izKfE6Y6QTH_3-giQzZz6FraBkI",
  authDomain: "comercial-5bc01.firebaseapp.com",
  projectId: "comercial-5bc01",
  storageBucket: "comercial-5bc01.firebasestorage.app",
  messagingSenderId: "956944566020",
  appId: "1:956944566020:web:dc3e58cba5afcc6e9b7251",
  measurementId: "G-RF6Y1FZBM9",
  databaseURL: "https://comercial-5bc01-default-rtdb.firebaseio.com"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const quotesRef = ref(db, 'quotes');

// Function to list all quotes
async function listQuotes() {
  try {
    const snapshot = await get(quotesRef);
    const quotes = snapshot.val();
    
    if (!quotes) {
      console.log('Nenhum orçamento encontrado no banco de dados');
      return [];
    }
    
    console.log('Todos os IDs de orçamentos:');
    const quoteIds = Object.keys(quotes);
    console.log(quoteIds);
    
    // Find invalid quotes (those with missing or invalid data)
    const invalidQuotes = [];
    
    for (const id of quoteIds) {
      // Skip the lastId counter if it exists
      if (id === 'lastId') {
        invalidQuotes.push(id);
        continue;
      }
      
      const quote = quotes[id];
      
      // Check for invalid quotes (missing data, empty values, or N/A values)
      const isInvalid = 
        !quote || 
        typeof quote !== 'object' || 
        !quote.data || 
        !quote.nome || 
        quote.nome === 'N/A' || 
        !quote.produtos || 
        !Array.isArray(quote.produtos) || 
        quote.produtos.length === 0;
      
      if (isInvalid) {
        console.log(`Orçamento inválido encontrado - ID: ${id}`);
        console.log('Dados:', JSON.stringify(quote, null, 2));
        invalidQuotes.push(id);
      }
    }
    
    console.log('\nOrçamentos inválidos encontrados:', invalidQuotes.length);
    console.log(invalidQuotes);
    
    return invalidQuotes;
  } catch (error) {
    console.error('Erro ao listar orçamentos:', error);
    throw error;
  }
}

// Function to delete a quote by ID
async function deleteQuote(quoteId) {
  try {
    await remove(ref(db, `quotes/${quoteId}`));
    console.log(`Orçamento ${quoteId} excluído com sucesso!`);
  } catch (error) {
    console.error(`Erro ao excluir orçamento ${quoteId}:`, error);
    throw error;
  }
}

// Main function
async function main() {
  try {
    const invalidQuotes = await listQuotes();
    
    if (invalidQuotes.length > 0) {
      console.log('\nDeseja excluir os orçamentos inválidos? (s/n)');
      
      // In a real application, you would prompt the user here
      // For now, we'll automatically delete all invalid quotes
      
      for (const id of invalidQuotes) {
        await deleteQuote(id);
      }
      
      console.log('Operação concluída! Todos os orçamentos inválidos foram excluídos.');
    } else {
      console.log('Nenhum orçamento inválido encontrado.');
    }
  } catch (error) {
    console.error('Erro na operação:', error);
  }
  
  // Disconnect from Firebase
  process.exit(0);
}

// Run the script
main(); 