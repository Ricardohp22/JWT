document.addEventListener('DOMContentLoaded', (e) =>{
    document.getElementById('btnLogin').addEventListener('click', () =>{
        console.log('Haremos loggin');
        login();
        
    })
});

async function login() {
  const dataToSend = { username: 'José', password: "123456" };
  try {
    const response = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dataToSend),//Convierte el objeto en una cadena string con fromato JSON
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    setTimeout(() =>{
        window.location.href = '/protected';
    }, 2000);
    const result = await response.json();
    console.log(result);
  } catch (error) {
    console.error('Error posting data:', error);
  }
}

