// Autores: Sebastian Khazzaka
// Número de estudiante: 233518
// Grupo: N1A

class Carrera {
    constructor(nombre, departamento, fecha, cupo = 30) {
      this.nombre = nombre;
      this.departamento = parseInt(departamento);
      this.fecha = new Date(fecha);
      this.cupo = parseInt(cupo);
      this.inscriptos = [];
    }
    hayCupo() { return this.inscriptos.length < this.cupo; }
    agregarInscripcion(insc) {
      if (!this.hayCupo()) return false;
      this.inscriptos.push(insc);
      return true;
    }
    cantidad() { return this.inscriptos.length; }
    obtenerFechaTexto() { return this.fecha.toLocaleDateString('es-UY'); }
  }
  
  class Corredor {
    constructor(nombre, edad, cedula, fechaFicha, tipo = 'comun') {
      this.nombre = nombre;
      this.edad = parseInt(edad);
      this.cedula = cedula;
      this.fechaFicha = new Date(fechaFicha);
      this.tipo = tipo;
    }
    fichaVigente(fechaCarrera) {
      return this.fechaFicha >= new Date(fechaCarrera);
    }
  }
  
  class Patrocinador {
    constructor(nombre, rubro, carreras = []) {
      this.nombre = nombre;
      this.rubro = rubro;
      this.carreras = carreras;
    }
    actualizar(rubro, carreras) {
      this.rubro = rubro;
      this.carreras = carreras;
    }
  }
  
  class Inscripcion {
    constructor(corredor, carrera, numero) {
      this.corredor = corredor;
      this.carrera = carrera;
      this.numero = numero;
    }
  }
  
  class Sistema {
    constructor() {
      this.carreras = [];
      this.corredores = [];
      this.patrocinadores = [];
      this.inscripciones = [];
    }
  
    agregarCarrera(c) {
      if (this.carreras.some(x => x.nombre === c.nombre)) return false;
      this.carreras.push(c);
      return true;
    }
  
    agregarCorredor(c) {
      if (this.corredores.some(x => x.cedula === c.cedula)) return false;
      this.corredores.push(c);
      return true;
    }
  
    agregarPatrocinador(p) {
      let ex = this.patrocinadores.find(x => x.nombre === p.nombre);
      if (ex) ex.actualizar(p.rubro, p.carreras);
      else this.patrocinadores.push(p);
    }
  
    buscarCarrera(nombre) { return this.carreras.find(x => x.nombre === nombre); }
    buscarCorredor(cedula) { return this.corredores.find(x => x.cedula === cedula); }
  
    inscribir(cedula, carreraNombre) {
      let cor = this.buscarCorredor(cedula);
      let car = this.buscarCarrera(carreraNombre);
      if (!cor || !car) return 'Datos inválidos';
      if (!cor.fichaVigente(car.fecha)) return 'Ficha médica vencida';
      if (!car.hayCupo()) return 'No hay cupo';
      if (car.inscriptos.some(i => i.corredor.cedula === cedula)) return 'Ya inscripto';
  
      let numero = car.inscriptos.length + 1;
      let insc = new Inscripcion(cor, car, numero);
      car.agregarInscripcion(insc);
      this.inscripciones.push(insc);
      return insc;
    }
  }