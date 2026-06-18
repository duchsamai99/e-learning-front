<template>
  <div class="rich-editor" :class="{ 'rich-editor--error': hasError }">

    <!-- Toolbar -->
    <div class="rich-editor__toolbar">

      <!-- Text style -->
      <div class="toolbar-group">
        <button type="button" :class="{ active: editor?.isActive('bold') }" @click="editor?.chain().focus().toggleBold().run()" title="Bold">
          <strong>B</strong>
        </button>
        <button type="button" :class="{ active: editor?.isActive('italic') }" @click="editor?.chain().focus().toggleItalic().run()" title="Italic">
          <em>I</em>
        </button>
        <button type="button" :class="{ active: editor?.isActive('underline') }" @click="editor?.chain().focus().toggleUnderline().run()" title="Underline">
          <u>U</u>
        </button>
        <button type="button" :class="{ active: editor?.isActive('strike') }" @click="editor?.chain().focus().toggleStrike().run()" title="Strikethrough">
          <s>S</s>
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- Headings -->
      <div class="toolbar-group">
        <button type="button" :class="{ active: editor?.isActive('heading', { level: 1 }) }"
          @click="editor?.chain().focus().toggleHeading({ level: 1 }).run()" title="Heading 1">H1</button>
        <button type="button" :class="{ active: editor?.isActive('heading', { level: 2 }) }"
          @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()" title="Heading 2">H2</button>
        <button type="button" :class="{ active: editor?.isActive('heading', { level: 3 }) }"
          @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()" title="Heading 3">H3</button>
      </div>

      <div class="toolbar-divider" />

      <!-- Lists -->
      <div class="toolbar-group">
        <button type="button" :class="{ active: editor?.isActive('bulletList') }"
          @click="editor?.chain().focus().toggleBulletList().run()" title="Bullet List">
          <v-icon size="16">mdi-format-list-bulleted</v-icon>
        </button>
        <button type="button" :class="{ active: editor?.isActive('orderedList') }"
          @click="editor?.chain().focus().toggleOrderedList().run()" title="Ordered List">
          <v-icon size="16">mdi-format-list-numbered</v-icon>
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- Alignment -->
      <div class="toolbar-group">
        <button type="button" :class="{ active: editor?.isActive({ textAlign: 'left' }) }"
          @click="editor?.chain().focus().setTextAlign('left').run()" title="Align Left">
          <v-icon size="16">mdi-format-align-left</v-icon>
        </button>
        <button type="button" :class="{ active: editor?.isActive({ textAlign: 'center' }) }"
          @click="editor?.chain().focus().setTextAlign('center').run()" title="Align Center">
          <v-icon size="16">mdi-format-align-center</v-icon>
        </button>
        <button type="button" :class="{ active: editor?.isActive({ textAlign: 'right' }) }"
          @click="editor?.chain().focus().setTextAlign('right').run()" title="Align Right">
          <v-icon size="16">mdi-format-align-right</v-icon>
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- Extras -->
      <div class="toolbar-group">
        <button type="button" :class="{ active: editor?.isActive('blockquote') }"
          @click="editor?.chain().focus().toggleBlockquote().run()" title="Blockquote">
          <v-icon size="16">mdi-format-quote-close</v-icon>
        </button>
        <button type="button" :class="{ active: editor?.isActive('codeBlock') }"
          @click="editor?.chain().focus().toggleCodeBlock().run()" title="Code Block">
          <v-icon size="16">mdi-code-tags</v-icon>
        </button>
        <button type="button" @click="setLink" :class="{ active: editor?.isActive('link') }" title="Insert Link">
          <v-icon size="16">mdi-link</v-icon>
        </button>
        <button type="button" @click="editor?.chain().focus().setHorizontalRule().run()" title="Horizontal Rule">
          <v-icon size="16">mdi-minus</v-icon>
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- Undo / Redo -->
      <div class="toolbar-group">
        <button type="button" @click="editor?.chain().focus().undo().run()" :disabled="!editor?.can().undo()" title="Undo">
          <v-icon size="16">mdi-undo</v-icon>
        </button>
        <button type="button" @click="editor?.chain().focus().redo().run()" :disabled="!editor?.can().redo()" title="Redo">
          <v-icon size="16">mdi-redo</v-icon>
        </button>
      </div>
    </div>

    <!-- Editor content -->
    <editor-content :editor="editor" class="rich-editor__content" />

    <!-- Hint -->
    <div v-if="hint" class="rich-editor__hint">{{ hint }}</div>
  </div>
</template>

<script setup>
import { watch, onBeforeUnmount, onMounted } from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Write lesson content here...' },
  hint: { type: String, default: '' },
  hasError: { type: Boolean, default: false },
});

const emit = defineEmits(['update:modelValue']);

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit,
    Underline,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Placeholder.configure({ placeholder: props.placeholder }),
    Link.configure({ openOnClick: false, HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' } }),
  ],
  onUpdate({ editor }) {
    emit('update:modelValue', editor.getHTML());
  },
});

// Sync external changes (e.g. when editing existing lesson)
watch(() => props.modelValue, val => {
  if (editor.value && editor.value.getHTML() !== val) {
    editor.value.commands.setContent(val || '', false);
  }
});

function setLink() {
  const prev = editor.value?.getAttributes('link').href || '';
  const url = window.prompt('Enter URL', prev);
  if (url === null) return;
  if (url === '') {
    editor.value?.chain().focus().unsetLink().run();
  } else {
    editor.value?.chain().focus().setLink({ href: url }).run();
  }
}

onBeforeUnmount(() => editor.value?.destroy());
</script>

<style scoped>
.rich-editor {
  border: 1px solid rgba(0,0,0,0.38);
  border-radius: 4px;
  background: white;
  transition: border-color 0.2s;
}
.rich-editor:focus-within {
  border-color: #1976D2;
  border-width: 2px;
}
.rich-editor--error {
  border-color: #B00020;
}

/* Toolbar */
.rich-editor__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  border-radius: 4px 4px 0 0;
}
.toolbar-group {
  display: flex;
  align-items: center;
  gap: 2px;
}
.toolbar-divider {
  width: 1px;
  height: 20px;
  background: #ddd;
  margin: 0 4px;
}
.rich-editor__toolbar button {
  min-width: 30px;
  height: 30px;
  padding: 0 6px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #444;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}
.rich-editor__toolbar button:hover:not(:disabled) { background: #e3e3e3; }
.rich-editor__toolbar button.active { background: #e3f2fd; color: #1976D2; }
.rich-editor__toolbar button:disabled { opacity: 0.35; cursor: default; }

/* Content area */
.rich-editor__content {
  padding: 12px 14px;
  min-height: 160px;
  outline: none;
}

/* Hint */
.rich-editor__hint {
  padding: 4px 14px 6px;
  font-size: 12px;
  color: rgba(0,0,0,0.6);
}
</style>

<!-- Global styles for TipTap content -->
<style>
.rich-editor__content .tiptap {
  outline: none;
  min-height: 140px;
  line-height: 1.7;
  font-size: 14px;
  color: #222;
}
.rich-editor__content .tiptap p { margin: 0 0 8px; }
.rich-editor__content .tiptap h1 { font-size: 1.6em; font-weight: bold; margin: 12px 0 6px; }
.rich-editor__content .tiptap h2 { font-size: 1.3em; font-weight: bold; margin: 10px 0 4px; }
.rich-editor__content .tiptap h3 { font-size: 1.1em; font-weight: bold; margin: 8px 0 4px; }
.rich-editor__content .tiptap ul { padding-left: 20px; margin: 6px 0; }
.rich-editor__content .tiptap ol { padding-left: 20px; margin: 6px 0; }
.rich-editor__content .tiptap li { margin-bottom: 2px; }
.rich-editor__content .tiptap blockquote {
  border-left: 4px solid #1976D2;
  margin: 8px 0;
  padding: 6px 12px;
  background: #f5f9ff;
  color: #555;
  border-radius: 0 4px 4px 0;
}
.rich-editor__content .tiptap pre {
  background: #282c34;
  color: #abb2bf;
  padding: 12px 16px;
  border-radius: 6px;
  font-family: monospace;
  overflow-x: auto;
  margin: 8px 0;
}
.rich-editor__content .tiptap code {
  background: #f0f0f0;
  padding: 2px 5px;
  border-radius: 3px;
  font-family: monospace;
  font-size: 0.9em;
}
.rich-editor__content .tiptap a { color: #1976D2; text-decoration: underline; }
.rich-editor__content .tiptap hr { border: none; border-top: 2px solid #e0e0e0; margin: 12px 0; }
.rich-editor__content .tiptap p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  color: #aaa;
  pointer-events: none;
  float: left;
  height: 0;
}
</style>
