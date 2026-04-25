import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';
import React, { useRef, useEffect, useMemo } from 'react';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

function applyQuillToolbarHints(toolbar) {
  if (!toolbar) return;

  const setHint = (el, text) => {
    if (!el || !text) return;
    el.setAttribute('title', text);
    el.setAttribute('aria-label', text);
  };

  const buttonHints = [
    ['.ql-bold', 'Bold: Makes the text thicker for strong emphasis (shortcut: Ctrl+B).'],
    ['.ql-italic', 'Italic: Slants the text; often used for terms or light emphasis (Ctrl+I).'],
    ['.ql-underline', 'Underline: Draws a line under the text for emphasis.'],
    ['.ql-strike', 'Strikethrough: Line through text - useful for removed or outdated wording.'],
    ['.ql-blockquote', 'Block quote: Indented quote style for citations or highlighted excerpts.'],
    ['.ql-code-block', 'Code block: Fixed-width block for snippets, commands, or monospace content.'],
    ['.ql-link', 'Link: Turn selected text into a clickable web address (URL).'],
    ['.ql-image', 'Image: Insert a picture from your device into the document.'],
    ['.ql-clean', 'Clear formatting: Remove bold, colour, and other styles from the selection.'],
    ['button.ql-list[value="ordered"]', 'Numbered list: Ordered steps or ranked items (1, 2, 3...).'],
    ['button.ql-list[value="bullet"]', 'Bullet list: Unordered points or checklists.'],
    ['button.ql-indent[value="-1"]', 'Decrease indent: Move paragraph or list left.'],
    ['button.ql-indent[value="+1"]', 'Increase indent: Move paragraph or list right.'],
    ['button.ql-script[value="sub"]', 'Subscript: Small text slightly below the line (e.g. formulas).'],
    ['button.ql-script[value="super"]', 'Superscript: Small text slightly above the line (e.g. footnote marks).'],
  ];

  buttonHints.forEach(([selector, text]) => {
    toolbar.querySelectorAll(selector).forEach((el) => setHint(el, text));
  });

  const pickerHints = [
    ['.ql-header', 'Headings: Choose Normal or Heading 1-3 for section titles.'],
    ['.ql-font', 'Font family: Change the typeface of the selected text.'],
    ['.ql-size', 'Text size: Smaller, normal, large, or huge relative size.'],
    ['.ql-color', 'Text colour: Change the colour of the selected text.'],
    ['.ql-background', 'Highlight: Background colour behind the selected text.'],
    ['.ql-align', 'Alignment: Left, centre, right, or justify the paragraph.'],
  ];

  pickerHints.forEach(([selector, text]) => {
    const picker = toolbar.querySelector(selector);
    const label = picker?.querySelector?.('.ql-picker-label');
    if (label) setHint(label, text);
  });
}

const RichTextEditor = ({ value, onChange, fontSize, lineSpacing, textAlign, wrapperClassName = '', isDark = true }) => {
  const wrapRef = useRef(null);
  const quillRef = useRef(null);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          ['blockquote', 'code-block'],
          [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
          [{ script: 'sub' }, { script: 'super' }],
          [{ color: [] }, { background: [] }],
          [{ font: [] }],
          [{ size: ['small', false, 'large', 'huge'] }],
          ['link', 'image'],
          [{ align: [] }],
          ['clean'],
        ],
        handlers: {
          image: function imageHandler() {
            const quill = quillRef.current?.getEditor?.();
            if (!quill) return;
            const input = document.createElement('input');
            input.setAttribute('type', 'file');
            input.setAttribute('accept', 'image/*');
            input.click();
            input.onchange = () => {
              const file = input.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const range = quill.getSelection(true);
                const index = range?.index ?? quill.getLength();
                quill.insertEmbed(index, 'image', reader.result);
                quill.setSelection(index + 1);
              };
              reader.readAsDataURL(file);
            };
          },
        },
      },
      clipboard: {
        matchVisual: false,
      },
    }),
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const toolbar = wrapRef.current?.querySelector('.ql-toolbar');
      if (!toolbar) return;

      toolbar.classList.add('!rounded-t-3xl');
      if (isDark) {
        toolbar.classList.add('!border-white/10', 'dark:!border-slate-600', 'dark:!bg-slate-800');
      } else {
        toolbar.classList.add('!border-slate-200', '!bg-white');
      }

      applyQuillToolbarHints(toolbar);
    }, 120);

    return () => clearTimeout(timer);
  }, [isDark]);

  return (
    <div
      ref={wrapRef}
      className={`rich-text-editor-root mt-5 mb-4 rounded-3xl border p-4 shadow-inner shadow-black/10 ${
        isDark ? 'border-white/10 bg-slate-950/30' : 'border-slate-200 bg-white'
      } ${wrapperClassName}`}
      style={{
        width: '215.9mm',
        height: '279.4mm',
        margin: '0 auto',
        lineHeight: lineSpacing,
        textAlign: textAlign,
      }}
    >
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        placeholder="Your content here..."
        style={{ fontSize: fontSize ? `${fontSize}px` : undefined }}
        className={`rich-text-quill border-x border-b !rounded-b-3xl ${isDark ? 'border-white/10' : 'border-slate-200'}`}
      />
    </div>
  );
};

export default RichTextEditor;
