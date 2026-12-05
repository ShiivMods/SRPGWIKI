import {esc} from './markdown.mjs';
export const readButton=id=>'<div class="read-control"><button type="button" class="read-toggle" data-read-id="'+esc(id)+'" aria-pressed="false" hidden>Marquer comme lu</button><span class="read-feedback" role="status"></span></div>';
