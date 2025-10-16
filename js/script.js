// Autores: Sebastian Khazzaka
// Número de estudiante: 233518
// Grupo: N1A

let sistema = new Sistema();

window.addEventListener('load', () => {
  // 1) Carga la librería únicamente cuando la página esté armada
  google.charts.load('current', { packages: ['geochart'] });
  google.charts.setOnLoadCallback(init);
});

const nombresDepto = [
  '', 'Montevideo','Canelones','Maldonado','Rocha','Treinta y Tres','Cerro Largo',
  'Rivera','Artigas','Salto','Paysandú','Río Negro','Soriano','Colonia','San José',
  'Flores','Florida','Lavalleja','Durazno','Tacuarembó'
];

function init() {
  // Mostrar “Datos” al arrancar
  mostrarSeccion('datos');

  // Menú
  document.getElementById('btn-datos')
          .addEventListener('click',  () => mostrarSeccion('datos'));
  document.getElementById('btn-estadisticas')
          .addEventListener('click', () => mostrarSeccion('estadisticas'));

  // Formularios
  document.getElementById('form-carreras').onsubmit        = agregarCarrera;
  document.getElementById('form-corredores').onsubmit     = agregarCorredor;
  document.getElementById('form-patrocinadores').onsubmit = agregarPatrocinador;
  document.getElementById('form-inscripciones').onsubmit  = inscribirCorredor;

  // Radios de consulta y mapa
  document.getElementById('carrera-consulta').onchange      = actualizarConsulta;
  document.getElementsByName('ordenar')
          .forEach(r => r.onchange = actualizarConsulta);
  document.getElementsByName('visualizacion')
          .forEach(r => r.onchange = drawChart);

  // Listas y combos iniciales
  llenarDepartamentos();
  actualizarCombos();

  // Toggle multi-select para patrocinadores
  const selPat = document.getElementById('carreras-patrocina');
  selPat.addEventListener('mousedown', e => {
    e.preventDefault();
    e.target.selected = !e.target.selected;
  });

  // Estadísticas y consulta iniciales
  actualizarEstadisticas();
  actualizarConsulta();
}



function mostrarSeccion(id) {
  const datos = document.getElementById('datos');
  const stats = document.getElementById('estadisticas');
  datos.style.display  = id === 'datos'       ? 'block' : 'none';
  stats.style.display  = id === 'estadisticas'? 'block' : 'none';

  if (id === 'estadisticas') {
    // Solo dibujamos si hay al menos una carrera
    if (sistema.carreras.length > 0) {
      drawChart();
    } else {
      // Si no hay datos, mostramos un mensaje
      document.getElementById('geochart').innerHTML =
        '<p style="text-align:center; padding:1em;">Sin datos para mostrar</p>';
    }
  }
}

function llenarDepartamentos() {
  const lista = [
    'Montevideo','Canelones','Maldonado','Rocha','Treinta y Tres','Cerro Largo','Rivera','Artigas','Salto','Paysandú',
    'Río Negro','Soriano','Colonia','San José','Flores','Florida','Lavalleja','Durazno','Tacuarembó'
  ];
  let sel = document.getElementById('departamento');
  lista.forEach((d,i)=> sel.add(new Option(d, i+1)) );
}

function agregarCarrera(ev) {
  ev.preventDefault();
  let c = new Carrera(
    document.getElementById('nombre-carrera').value,
    document.getElementById('departamento').value,
    document.getElementById('fecha-carrera').value,
    document.getElementById('cupo').value
  );
  if (!sistema.agregarCarrera(c)) return alert('Nombre duplicado');
  alert('Carrera agregada');
  ev.target.reset();
  actualizarCombos();
  actualizarEstadisticas();
}

function agregarCorredor(ev) {
  ev.preventDefault();
  let c = new Corredor(
    document.getElementById('nombre-corredor').value,
    document.getElementById('edad-corredor').value,
    document.getElementById('cedula-corredor').value,
    document.getElementById('fecha-ficha').value,
    document.querySelector('input[name="tipo"]:checked').value
  );
  if (!sistema.agregarCorredor(c)) return alert('Cédula duplicada');
  alert('Corredor agregado');
  ev.target.reset();
  actualizarCombos();
  actualizarEstadisticas();
}

function agregarPatrocinador(ev) {
  ev.preventDefault();
  let options = Array.from(
    document.getElementById('carreras-patrocina').selectedOptions
  ).map(o=>o.value);
  if (!options.length) return alert('Seleccione al menos una');
  let p = new Patrocinador(
    document.getElementById('nombre-patrocinador').value,
    document.getElementById('rubro').value,
    options
  );
  sistema.agregarPatrocinador(p);
  alert('Patrocinador agregado/actualizado.');
  ev.target.reset();
}

function inscribirCorredor(ev) {
  ev.preventDefault();
  const ced = document.getElementById('select-corredor').value;
  const carNombre = document.getElementById('select-carrera').value;
  const res = sistema.inscribir(ced, carNombre);
  if (typeof res === 'string') {
    return alert(res);  // error: ficha vencida, sin cupo, etc.
  }

  // Extraer datos
  const cor = res.corredor;
  const car = res.carrera;
  const depto = nombresDepto[car.departamento];
  const fechaCarr = car.fecha.toLocaleDateString('es-UY');
  // Lista de patrocinadores de esa carrera
  const pats = sistema.patrocinadores
    .filter(p => p.carreras.includes(car.nombre))
    .map(p => `${p.nombre} (${p.rubro})`)
    .join(', ') || '—';

  // Construir el mensaje como el ejemplo
  const msg =
    `Número: ${res.numero}\n` +
    `Nombre: ${cor.nombre} ${cor.edad} años, CI: ${cor.cedula} Ficha Médica ${cor.fechaFicha.toLocaleDateString('es-UY')}\n` +
    `${cor.tipo === 'elite' ? 'Élite' : 'Común'}\n` +
    `Carrera: ${car.nombre} en ${depto} el ${fechaCarr} Cupo: ${car.cupo}\n` +
    `${pats}`;

  alert(msg);
  generarPDF(res, msg);
  actualizarEstadisticas();
  actualizarConsulta();
  drawChart();
}

function generarPDF(insc, texto) {
  const cont = document.createElement('pre');
  cont.textContent = texto;
  html2pdf().from(cont)
    .save(`Inscripcion_${insc.carrera.nombre}_${insc.numero}.pdf`);
}

function actualizarCombos() {
    // toma los selects…
    let selC = document.getElementById('select-carrera');
    let selP = document.getElementById('select-corredor');
    let selCP = document.getElementById('carreras-patrocina');
    let selCons = document.getElementById('carrera-consulta');
  
    // los vacía…
    [selC, selCP, selCons].forEach(s => s.innerHTML = '');
    selP.innerHTML = '';
  
    // y por cada carrera crea <option> y las añade a:
    //  - select-carrera    (inscripciones)
    //  - carreras-patrocina
    //  - carrera-consulta  (consulta de inscriptos)
    sistema.carreras.forEach(c => {
      let opt = new Option(c.nombre, c.nombre);
      selC.add(opt.cloneNode(true));
      selCP.add(opt.cloneNode(true));
      selCons.add(opt.cloneNode(true));
    });
  
    // y por cada corredor crea <option> para select-corredor
    sistema.corredores
      .sort((a,b)=> a.nombre.localeCompare(b.nombre))
      .forEach(c => selP.add(
        new Option(`${c.nombre} (${c.cedula})`, c.cedula)
      ));
  }

function actualizarEstadisticas() {
  let total = sistema.inscripciones.length;
  let nCarr = sistema.carreras.length;
  document.getElementById('promedio').textContent = nCarr? (total/nCarr).toFixed(2): '0.00';

  // Más inscriptos:
  let max = Math.max(...sistema.carreras.map(c=>c.cantidad()),0);
  let listMas = sistema.carreras.filter(c=>c.cantidad()===max && max>0)
    .map(c=>`<li>${c.nombre} (${c.cantidad()})</li>`).join('') || '<li>—</li>';
  document.getElementById('mas-inscriptos').innerHTML = listMas;

  // Sin inscriptos:
  let sin = sistema.carreras.filter(c=>c.cantidad()===0)
    .sort((a,b)=>a.fecha-b.fecha)
    .map(c=>`<li>${c.nombre} (${c.obtenerFechaTexto()})</li>`)
    .join('') || '<li>—</li>';
  document.getElementById('sin-inscriptos').innerHTML = sin;

  // % elite:
  let elites = sistema.corredores.filter(c=>c.tipo==='elite').length;
  document.getElementById('porcentaje-elite').textContent = sistema.corredores.length?
    `${((elites/sistema.corredores.length)*100).toFixed(2)}%`:'0%';
}

function actualizarConsulta() {
  let sel = document.getElementById('carrera-consulta').value;
  let orden = document.querySelector('input[name="ordenar"]:checked').value;
  let car = sistema.buscarCarrera(sel);
  let lista = car? [...car.inscriptos] : [];
  lista.sort((a,b)=> orden==='nombre'?
    a.corredor.nombre.localeCompare(b.corredor.nombre): a.numero-b.numero
  );
  let html = lista.map(i=>
    `<tr class="${i.corredor.tipo==='elite'?'elite':''}">
       <td>${i.corredor.nombre}</td>
       <td>${i.corredor.edad}</td>
       <td>${i.corredor.cedula}</td>
       <td>${i.corredor.fechaFicha.toLocaleDateString()}</td>
       <td>${i.numero}</td>
     </tr>`).join('') || '<tr><td colspan="5">—</td></tr>';
  document.getElementById('cuerpo-consulta').innerHTML = html;
}

function drawChart() {
  // 1) Tipo de visualización
  const type = document.querySelector('input[name="visualizacion"]:checked').value;

  // 2) Contar carreras o inscripciones por departamento
  const counts = {};
  console.log('drawChart: counts =', counts);
  if (type === 'carrera') {
    sistema.carreras.forEach(c => {
      counts[c.departamento] = (counts[c.departamento] || 0) + 1;
    });
  } else {
    sistema.inscripciones.forEach(i => {
      const d = i.carrera.departamento;
      counts[d] = (counts[d] || 0) + 1;
    });
  }

  // 3) Crear dataArr incluyendo todas las 19 provincias
  const dataArr = [[
    'Departamento',
    type === 'carrera' ? 'Carreras' : 'Inscripciones'
  ]];
  for (let d = 1; d <= 19; d++) {
    dataArr.push([ nombresDepto[d], counts[d] || 0 ]);
  }

  const data = google.visualization.arrayToDataTable(dataArr);

  // 4) Opciones con degradado y leyenda dentro de colorAxis
  const options = {
    region: 'UY',
    resolution: 'provinces',
    // fondo claro para que el mapa resalte
    backgroundColor: '#f5f5f5',
    // provincias sin dato (0) totalmente blancas
    datalessRegionColor: '#ffffff',
    // borde blanco entre departamentos para distinguirlos mejor
    regionStrokeColor: '#ffffff',
    regionStrokeWidth: 1,
    // eje de color de claro (prácticamente blanco-azul) a azul oscuro
    colorAxis: {
      minValue: 0,
      colors: ['#9CB0C9', '#073072']  
    },
    regionStrokeColor: '#000000',
    regionStrokeWidth: 1,
    legend: { position: 'bottom' }
  };

  // 5) Dibujar GeoChart
  const chart = new google.visualization.GeoChart(
    document.getElementById('geochart')
  );
  chart.draw(data, options);

  // 6) Pop-up al click
  google.visualization.events.addListener(chart, 'select', () => {
    const sel = chart.getSelection()[0];
    if (!sel) return;
    const dep = dataArr[sel.row + 1][0];
    const val = dataArr[sel.row + 1][1];
    alert(`${nombresDepto[dep]}: ${val}`);
  });


  
}