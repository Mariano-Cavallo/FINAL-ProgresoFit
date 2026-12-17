import { crear } from '../dom.js';

const TEXTO_VACIO = 'Arrastrá una imagen acá o hacé click para seleccionar';

export class DragDrop {
    input;
    div;//el div es lo que el usuario va a ver, dentro de el va a ver un span que va a
    //tener el texto de "arrastra aqui o selecciona un archivo" o el nombre del archivo
    //insertado por el usuario, va a ir variando segun se inserten/saquen archivos
    //ademas dentro del div va a estar tambien el input original del html
    span;
    constructor(pInput) {
        this.input = document.querySelector(pInput);
        if (!this.input || this.input.type !== 'file') {
            console.error('DragDrop: el elemento debe ser un input de tipo file');
            return;
        }
        this.div = crear('div', { class: 'drag-drop-area' });
        this.span = crear('span', {}, TEXTO_VACIO);
        //se inserta el div justo antes del input y despues se mete el input adentro:
        //el usuario ve un div, no ve un input
        this.input.parentNode.insertBefore(this.div, this.input);
        this.div.appendChild(this.input);
        this.div.appendChild(this.span);
        //click sobre el div = click sobre el input, que es el que abre el sistema de archivos
        this.div.addEventListener('click', () => this.input.click());
        this.input.addEventListener('click', (e) => e.stopPropagation());
        //por defecto el navegador rechaza el drop: preventDefault en dragover lo habilita
        this.div.addEventListener('dragover', (e) => e.preventDefault());

        this.div.addEventListener('drop', (e) => {
            e.preventDefault();
            const archivo = e.dataTransfer.files[0];//obtengo el archivo dropeado
            if (!archivo) return;
            //no se puede asignar una FileList al input, pero si la de un DataTransfer nuevo
            const dataTransf = new DataTransfer();
            dataTransf.items.add(archivo);
            this.input.files = dataTransf.files;
            this.actualizarTexto();
        });
        //si el input cambia, se cambia el contenido del div
        this.input.addEventListener('change', () => this.actualizarTexto());
    }

    actualizarTexto() {
        this.span.textContent = this.input.files.length > 0 ? this.input.files[0].name : TEXTO_VACIO;
        this.input.dispatchEvent(new Event('blur'));//para que FormValidation valide
    }
}
