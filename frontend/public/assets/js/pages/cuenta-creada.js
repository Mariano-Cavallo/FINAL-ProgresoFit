import { montarLayout } from '../layout.js';

montarLayout();

document.querySelector('#aviso').hidden = !new URLSearchParams(location.search).has('sinFoto');
