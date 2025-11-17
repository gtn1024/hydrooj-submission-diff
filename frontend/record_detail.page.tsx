import 'diff2html/bundles/css/diff2html.min.css';

import { addPage, NamedPage, request } from '@hydrooj/ui-default';
import { createTwoFilesPatch } from 'diff';
import { html } from 'diff2html';

addPage(new NamedPage('record_detail', async () => {
  const url = window.location.pathname;
  const diffUrl = url.endsWith('/') ? `${url}diff` : `${url}/diff`;

  try {
    const { previous, current } = await request.get(diffUrl);
    if (previous === null) return;

    const mainContent = document.querySelector('.main .medium-9');
    if (!mainContent) return;

    const diff = createTwoFilesPatch('a', 'b', previous, current);
    const diff2htmlOutput = html(diff, { drawFileList: false, renderNothingWhenEmpty: true });

    const div = $(`
    <div class="section visible">
      <div class="section__header">
        <h1 class="section__title">Diff</h1>
        <div class="section__tools">
          <button class="primary rounded button" id="toggle-diff-view">Switch View</button>
        </div>
      </div>
      <div class="section__body">
        <div id="diff-html" style="display: block;"></div>
        <div id="diff-raw" style="display: none;">
          <pre><code></code></pre>
        </div>
      </div>
    </div>`);

    div.find('#diff-raw code').text(diff);
    div.find('#diff-html').html(diff2htmlOutput);
    $(div).find('.d2h-file-collapse').hide();

    let isRawView = false;
    div.find('#toggle-diff-view').on('click', () => {
      isRawView = !isRawView;
      if (isRawView) {
        div.find('#diff-raw').show();
        div.find('#diff-html').hide();
      } else {
        div.find('#diff-raw').hide();
        div.find('#diff-html').show();
      }
    });

    $('.main>.row>.medium-9').append(div);
  } catch (e) {
    console.error('Failed to fetch record diff', e);
  }
}));
