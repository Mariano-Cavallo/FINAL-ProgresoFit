import { crear } from '../dom.js';

/* El objetivo de esta clase es evitar que el usuario envíe el
formulario con datos inválidos, mostrándole mensajes de error en
tiempo real, campo por campo, sin depender del comportamiento
nativo del navegador (que es diferente en Chrome, Firefox, Safari).

El flujo sería:

1)Usuario llena el campo titulo y pasa al siguiente → el
componente valida ese campo y si está vacío muestra un span
rojo debajo con "El título es obligatorio"
2)Si el usuario lo corrige → el span desaparece (o se pone verde)
3)Si el usuario hace click en Crear libro sin completar todo → el
componente valida todos los campos a la vez y muestra todos los
errores juntos, sin enviar el form al servidor
*/
export class FormValidation {
    reglas;
    form;
    constructor(pFormulario, pReglas) {
        //las reglas van a tener cada uno de los campos del formulario
        //y las cosas a validar del mismo
        this.form = document.querySelector(pFormulario);
        if (!this.form) {
            console.error(`FormValidation: no existe el formulario ${pFormulario}`);
            return;
        }
        this.reglas = pReglas;
        for (const regla in this.reglas) {
            //span vacio para posibles mensajes de error futuros
            const span = crear('span', { id: `error-${regla}`, class: 'mensaje-error', 'aria-live': 'polite' });
            const input = this.form.querySelector('#' + regla);
            // si el input está dentro de un drag-drop-area, el span va después del div contenedor
            const contenedor = input.closest('.drag-drop-area') ?? input;
            contenedor.insertAdjacentElement('afterend', span);
            //al abandonar el campo se verifica que lo ingresado sea correcto
            input.addEventListener('blur', () => this.validacionIndividual(regla));
        }
        this.form.addEventListener('submit', (e) => {
            if (!this.validacionTotal()) //si el formulario es invalido
                e.preventDefault();//cancela el envio del formulario
        });
    }

    validacionTotal() {
        let valido = true;
        for (const regla in this.reglas) {
            this.validacionIndividual(regla);
            if (this.form.querySelector('#error-' + regla).textContent !== '')
                valido = false;
        }
        return valido;
    }

    validacionIndividual(id) {
        const input = this.form.querySelector('#' + id);
        const regla = this.reglas[id];//funcion validar + mensaje
        const span = this.form.querySelector('#error-' + id);
        const resultado = regla.validar(input);//se guarda para distinguir null de false

        if (resultado === null) {
            //campo opcional vacío → estado neutro, sin color ni mensaje
            input.classList.remove('input-error', 'input-ok');
            span.textContent = '';
        } else if (!resultado) {
            input.classList.add('input-error');
            input.classList.remove('input-ok');
            span.textContent = regla.mensaje;
        } else {
            input.classList.add('input-ok');
            input.classList.remove('input-error');
            span.textContent = '';
        }
    }
}
