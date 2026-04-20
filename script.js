document.addEventListener('DOMContentLoaded', cargarDatos);
const form = document.getElementById('loan-form');

// REGISTRAR PRÉSTAMO
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const cliente = document.getElementById('cliente').value;
    const monto = parseFloat(document.getElementById('monto').value);

    const nuevoPrestamo = {
        id: Date.now(),
        cliente: cliente,
        montoOriginal: monto,
        saldo: monto
    };

    let prestamos = JSON.parse(localStorage.getItem('prestamos')) || [];
    prestamos.push(nuevoPrestamo);
    localStorage.setItem('prestamos', JSON.stringify(prestamos));

    form.reset();
    cargarDatos();
});

// CARGAR TABLAS (ACTIVOS E HISTORIAL)
function cargarDatos() {
    const tbodyActivos = document.querySelector('#loan-table tbody');
    const tbodySaldados = document.querySelector('#history-table tbody');
    
    tbodyActivos.innerHTML = '';
    tbodySaldados.innerHTML = '';
    
    let prestamos = JSON.parse(localStorage.getItem('prestamos')) || [];

    prestamos.forEach(p => {
        const row = document.createElement('tr');
        
        if (p.saldo > 0) {
            // TABLA ACTIVOS
            row.innerHTML = `
                <td><strong>${p.cliente}</strong></td>
                <td>$${p.montoOriginal.toLocaleString()}</td>
                <td style="color: #ef4444; font-weight: bold;">$${p.saldo.toLocaleString()}</td>
                <td>
                    <div style="display: flex; gap: 5px;">
                        <input type="number" id="pago-${p.id}" placeholder="Monto" style="width: 90px; padding: 5px;">
                        <button class="btn-pagar" onclick="procesarAbono(${p.id})">Abonar</button>
                    </div>
                </td>
            `;
            tbodyActivos.appendChild(row);
        } else {
            // TABLA HISTORIAL
            row.innerHTML = `
                <td>${p.cliente}</td>
                <td>$${p.montoOriginal.toLocaleString()}</td>
                <td style="color: #10b981; font-weight: bold;">✓ SALDADO</td>
            `;
            tbodySaldados.appendChild(row);
        }
    });
}

// PROCESAR ABONOS PERSONALIZADOS
function procesarAbono(id) {
    const input = document.getElementById(`pago-${id}`);
    const montoAbono = parseFloat(input.value);

    if (isNaN(montoAbono) || montoAbono <= 0) {
        alert("Ingresa un monto válido para el abono.");
        return;
    }

    let prestamos = JSON.parse(localStorage.getItem('prestamos'));
    
    prestamos = prestamos.map(p => {
        if(p.id === id) {
            if (montoAbono > p.saldo) {
                alert(`El abono supera la deuda de $${p.saldo}`);
            } else {
                p.saldo = parseFloat((p.saldo - montoAbono).toFixed(2));
                if(p.saldo === 0) {
                    alert(`¡Excelente! El cliente ${p.cliente} ha saldado su cuenta.`);
                }
            }
        }
        return p;
    });

    localStorage.setItem('prestamos', JSON.stringify(prestamos));
    cargarDatos();
}