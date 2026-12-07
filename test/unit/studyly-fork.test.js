// Tests for changes that only exist in the Studyly fork. Kept in their own
// file so upstream merges don't conflict with them.
suite('Studyly fork', function () {
  const $ = window.test_only_jquery;

  suite('line-break opportunities around + and =', function () {
    var mq;
    setup(function () {
      mq = MQ.MathField($('<span></span>').appendTo('#mock')[0]);
    });

    function operatorSpans() {
      return mq.el().querySelectorAll('.mq-root-block wbr + span');
    }

    test('binary + is wrapped in <wbr> and styled as binary', function () {
      mq.latex('x+y');
      assert.equal(
        mq.html(),
        '<var>x</var><span><wbr><span class="mq-binary-operator">+</span><wbr></span><var>y</var>'
      );
    });

    test('= is wrapped in <wbr> and styled as binary', function () {
      mq.latex('x=y');
      assert.equal(
        mq.html(),
        '<var>x</var><span><wbr><span class="mq-binary-operator">=</span><wbr></span><var>y</var>'
      );
    });

    test('unary + is not styled as binary', function () {
      mq.latex('+1');
      var plus = operatorSpans()[0];
      assert.equal(plus.textContent, '+');
      assert.ok(!plus.classList.contains('mq-binary-operator'));
    });

    test('+ switches between unary and binary while typing', function () {
      mq.typedText('+');
      var plus = operatorSpans()[0];
      assert.ok(!plus.classList.contains('mq-binary-operator'), 'leading +');

      mq.keystroke('Home').typedText('1');
      plus = operatorSpans()[0];
      assert.ok(plus.classList.contains('mq-binary-operator'), '1+');

      mq.keystroke('Home').keystroke('Shift-Right').keystroke('Backspace');
      plus = operatorSpans()[0];
      assert.ok(
        !plus.classList.contains('mq-binary-operator'),
        'leading + again'
      );
    });

    test('- and \\pm keep the operator class on their own span', function () {
      mq.latex('1-2\\pm3');
      var binaryOperators = mq
        .el()
        .querySelectorAll('.mq-root-block > .mq-binary-operator');
      assert.equal(binaryOperators.length, 2);
    });
  });

  suite('Android keyboard input', function () {
    var el;
    setup(function () {
      el = $('<textarea>').appendTo('#mock');
    });

    // Android IMEs report every typed character as keydown "Unidentified"
    // without a keypress; upstream drops that input entirely.
    test('bare Unidentified keydown still types text', function (done) {
      saneKeyboardEvents(el[0], {
        addTextareaEventListeners(listeners) {
          for (let key in listeners) {
            el[0].addEventListener(key, listeners[key]);
          }
        },
        keystroke: noop,
        typedText: function (text) {
          assert.equal(text, 'a');
          done();
        }
      });

      trigger.keydown(el[0], 'Unidentified');
      trigger.keyup(el[0], 'Unidentified');
      el.val('a');
    });
  });
});
