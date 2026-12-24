"""Run with Python + Playwright Chromium. No real account or cloud traffic."""
import functools
import http.server
import os
import pathlib
import re
import threading

from playwright.sync_api import expect, sync_playwright


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page):
    page.set_default_timeout(4000)
    loc = page.locator
    js = page.evaluate

    def tap(selector):
        loc(selector).first.tap()

    def fresh():
        expect(loc('#feedback')).to_be_empty()
        expect(loc('#optionList .chosen, #optionList .correct, #optionList .incorrect')).to_have_count(0)
        expect(loc('#submitAnswer')).to_be_disabled()
        expect(loc('#questionNav .current')).not_to_have_class(re.compile('correct|wrong|self-reviewed'))

    def answer(correct):
        js("""ok => { const q=currentQ();
          const i=q.options.findIndex(o=>o.correct===ok);
          document.querySelector('[data-option="'+i+'"]').click();
        }""", correct)
        tap('#submitAnswer')
        expect(loc('#feedback')).to_contain_text('回答正确' if correct else '本题答错')

    tap('[data-page=wrong]')
    expect(loc('#reviewRetry')).to_be_disabled()
    tap('#savedTab')
    expect(loc('#reviewRetry')).to_be_disabled()
    js("""() => {
      const pick=u=>NEW.filter(q=>q.unit===u&&q.type==='single_choice').slice(0,2);
      const [x,y]=pick('L10'),[z]=pick('L8');
      for(const q of [x,y,z]) {
        const a=q.options.find(o=>!o.correct).id;
        if(!deutschSync.onSubmit(q,a))throw Error(q.id);
      }
      for(const q of [x,y,z,OLD[0]]) DLFavorites.toggle(q.id);
    }""")
    expect(loc('#reviewCount')).to_have_text('4 题')
    loc('#wrongFilter').select_option('archive')
    tap('#wrongList summary')
    expect(loc('#wrongList')).to_contain_text('未作答')
    expect(loc('#wrongList [data-review-feedback], #wrongList [data-review-q]')).to_have_count(0)
    tap('#wrongList [data-redo-q]')
    fresh()
    tap('#backSection')
    expect(loc('#wrongFilter')).to_have_value('archive')
    loc('#wrongFilter').select_option('L8')
    tap('#wrongTab')
    expect(loc('#reviewCount')).to_have_text('3 题')
    loc('#wrongFilter').select_option('L10')
    expect(loc('#reviewCount')).to_have_text('2 题')
    tap('#wrongList summary')
    expect(loc('#wrongList .why')).to_have_count(4)
    tap('#wrongList [data-review-q]')
    expect(loc('#feedback')).to_contain_text('本题答错')
    tap('#backSection')
    tap('#wrongList [data-redo-q]')
    fresh()
    tap('#backSection')
    tap('#wrongList summary')
    for w in (320,390,768,1440,390):
        page.set_viewport_size({'width':w,'height':844})
        assert js('document.documentElement.scrollWidth<=innerWidth+1'),w
    if os.getenv('REVIEW_SCREENSHOT'):
        page.screenshot(path=os.environ['REVIEW_SCREENSHOT'])
    tap('#savedTab')
    expect(loc('#wrongFilter')).to_have_value('L8')
    tap('#wrongTab')
    expect(loc('#wrongFilter')).to_have_value('L10')
    expect(loc('#reviewRetry')).to_have_text('错题重做')
    tap('#reviewRetry')
    fresh()
    expect(loc('#questionNav .correct,#questionNav .wrong')).to_have_count(0)
    assert js('activeList.length===2 && activeList.every(id=>qById(id).unit==="L10")')
    tap('#nextQuestion')
    fresh()
    tap('#prevQuestion')
    fresh()
    answer(True)
    tap('#nextQuestion')
    fresh()
    tap('#nextQuestion')
    expect(loc('#questionStem')).to_have_text('完成 1 / 2 道题')
    expect(loc('#questionCn')).to_contain_text('100%')
    tap('#summaryRetake')
    fresh()
    tap('#nextQuestion')
    fresh()
    tap('#prevQuestion')
    fresh()
    tap('#backSection')
    expect(loc('#reviewCount')).to_have_text('1 题')
    tap('#savedTab')
    loc('#wrongFilter').select_option('L10')
    expect(loc('#reviewCount')).to_have_text('2 题')
    expect(loc('#reviewRetry')).to_have_text('收藏题目重做')
    tap('#reviewRetry')
    fresh()
    before=js('activeList.slice()')
    tap('#favoriteQuestion')
    tap('#nextQuestion')
    fresh()
    assert js('activeList')==before
    answer(False)
    tap('#retryQuestion')
    tap('#prevQuestion')
    tap('#nextQuestion')
    fresh()
    tap('#nextQuestion')
    expect(loc('#questionStem')).to_have_text('完成 0 / 2 道题')
    expect(loc('#summaryReview')).to_be_disabled()
    tap('#backSection')
    expect(loc('#reviewCount')).to_have_text('1 题')
    tap('#wrongList summary')
    tap('#wrongList [data-favorite]')
    expect(loc('#reviewRetry')).to_be_disabled()
    expect(loc('#wrongList [data-review-item]')).to_have_count(0)
    loc('#wrongFilter').select_option('all')
    expect(loc('#reviewCount')).to_have_text('2 题')
    tap('#reviewRetry')
    tap('#nextQuestion')
    if js('currentQ().legacy'):
        tap('#prevQuestion')
    answer(True)
    tap('#nextQuestion')
    if js('!summaryMode'):
        tap('#nextQuestion')
    tap('#summaryReview')
    expect(loc('#recordList [data-review-item]')).to_have_count(1)
    tap('#recordList summary')
    tap('#recordList [data-redo-q]')
    fresh()
    tap('#backSection')
    expect(loc('#recordsPage')).to_be_visible()
    expect(loc('#recordList [data-review-item]')).to_have_count(1)
    page.reload()
    tap('[data-page=wrong]')
    tap('#savedTab')
    expect(loc('#reviewCount')).to_have_text('2 题')
    loc('#wrongFilter').select_option('L8')
    expect(loc('#wrongList .review-result')).to_have_text('答对')
    tap('#wrongTab')
    loc('#wrongFilter').select_option('L8')
    expect(loc('#reviewRetry')).to_be_disabled()


if __name__=='__main__':
    root=pathlib.Path(__file__).resolve().parents[1]
    handler=functools.partial(Quiet,directory=root)
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'))
        ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block')
        ctx.route('https://**',lambda r:r.abort())
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        check(page)
        assert not errors,errors
        print('PASS review filters, saved & wrong, fresh rounds, summary, persistence and navigation')
        browser.close()
        server.shutdown()
