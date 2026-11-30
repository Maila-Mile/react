import React, { useState, useEffect } from 'react';

const INITIAL_TASKS = [
  {
    id: 't-1',
    title: 'Landing page wireframe final karna hai',
    tag: 'Design',
    priority: 'high',
    status: 'todo',
    date: 'Nov 30',
  },
  {
    id: 't-2',
    title: 'API authentication bug fix',
    tag: 'Backend',
    priority: 'high',
    status: 'inprogress',
    date: 'Dec 01',
  },
  {
    id: 't-3',
    title: 'Client ke saath weekly sync call',
    tag: 'Meeting',
    priority: 'medium',
    status: 'todo',
    date: 'Dec 02',
  },
  {
    id: 't-4',
    title: 'Database schema setup & migration',
    tag: 'DevOps',
    priority: 'low',
    status: 'done',
    date: 'Nov 28',
  },
];

const COLUMNS = [
  { id: 'todo', title: 'To Do', dot: '#6366f1' },
  { id: 'inprogress', title: 'In Progress', dot: '#f59e0b' },
  { id: 'done', title: 'Completed', dot: '#10b981' },
];

const PRIORITY_STYLES = {
  high: { bg: '#fee2e2', text: '#b91c1c', label: 'High' },
  medium: { bg: '#fef3c7', text: '#b45309', label: 'Medium' },
  low: { bg: '#e0f2fe', text: '#0369a1', label: 'Low' },
};

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('human_kanban_v1');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [search, setSearch] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  // Modal / Quick Add state
  const [newTitle, setNewTitle] = useState('');
  const [newTag, setNewTag] = useState('Frontend');
  const [newPriority, setNewPriority] = useState('medium');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    localStorage.setItem('human_kanban_v1', JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
    });

    const newTask = {
      id: `t-${Date.now()}`,
      title: newTitle.trim(),
      tag: newTag.trim() || 'General',
      priority: newPriority,
      status: 'todo',
      date: today,
    };

    setTasks([newTask, ...tasks]);
    setNewTitle('');
    setIsAdding(false);
  };

  const handleDelete = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  // Drag and Drop Handlers
  const onDragStart = (e, id) => {
    setDraggedTaskId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e, colId) => {
    e.preventDefault();
    if (dragOverCol !== colId) setDragOverCol(colId);
  };

  const onDrop = (e, targetStatus) => {
    e.preventDefault();
    if (!draggedTaskId) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === draggedTaskId ? { ...task, status: targetStatus } : task
      )
    );
    setDraggedTaskId(null);
    setDragOverCol(null);
  };

  const filteredTasks = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.tag.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={ui.page}>
      {/* Inject clean hover & scrollbar polish */}
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #f6f5f2; }
        .task-card {
          transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
        }
        .task-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px -6px rgba(24, 24, 27, 0.12);
          border-color: #d4d4d8;
        }
        .del-btn { opacity: 0; transition: opacity 0.15s ease; }
        .task-card:hover .del-btn { opacity: 1; }
        .primary-btn:hover { background: #27272a !important; }
      `}</style>

      {/* Top Navigation / Header */}
      <header style={ui.header}>
        <div>
          <div style={ui.eyebrow}>WORKSPACE / SPRINT 04</div>
          <h1 style={ui.title}>Product Roadmap</h1>
        </div>

        <div style={ui.controls}>
          <div style={ui.searchWrapper}>
            <span style={ui.searchIcon}>⌕</span>
            <input
              type="text"
              placeholder="Search tasks or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={ui.searchInput}
            />
          </div>

          <button
            className="primary-btn"
            onClick={() => setIsAdding(!isAdding)}
            style={ui.addBtn}
          >
            {isAdding ? 'Close' : '+ New Task'}
          </button>
        </div>
      </header>

      {/* Expandable Inline Task Creator */}
      {isAdding && (
        <form onSubmit={handleAddTask} style={ui.creatorBar}>
          <input
            type="text"
            placeholder="Kya kaam karna hai? (e.g., Fix mobile navbar alignment)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            autoFocus
            style={ui.creatorInput}
          />
          <input
            type="text"
            placeholder="Tag (e.g., UI)"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            style={ui.creatorTagInput}
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
            style={ui.select}
          >
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          <button type="submit" className="primary-btn" style={ui.saveBtn}>
            Create Card
          </button>
        </form>
      )}

      {/* Kanban Columns Grid */}
      <main style={ui.board}>
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);
          const isOver = dragOverCol === col.id;

          return (
            <section
              key={col.id}
              onDragOver={(e) => onDragOver(e, col.id)}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => onDrop(e, col.id)}
              style={{
                ...ui.column,
                backgroundColor: isOver ? '#eceae4' : '#efede8',
                borderColor: isOver ? '#a1a1aa' : 'transparent',
              }}
            >
              {/* Column Header */}
              <div style={ui.colHeader}>
                <div style={ui.colTitleWrap}>
                  <span style={{ ...ui.dot, backgroundColor: col.dot }} />
                  <h2 style={ui.colTitle}>{col.title}</h2>
                </div>
                <span style={ui.badgeCount}>{colTasks.length}</span>
              </div>

              {/* Cards Container */}
              <div style={ui.cardList}>
                {colTasks.length === 0 ? (
                  <div style={ui.emptySlot}>Drop cards here</div>
                ) : (
                  colTasks.map((task) => {
                    const pStyle = PRIORITY_STYLES[task.priority];
                    const isDragging = draggedTaskId === task.id;

                    return (
                      <article
                        key={task.id}
                        draggable
                        onDragStart={(e) => onDragStart(e, task.id)}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverCol(null);
                        }}
                        className="task-card"
                        style={{
                          ...ui.card,
                          opacity: isDragging ? 0.45 : 1,
                        }}
                      >
                        <div style={ui.cardTop}>
                          <span style={ui.tagPill}>{task.tag}</span>
                          <button
                            onClick={() => handleDelete(task.id)}
                            className="del-btn"
                            title="Delete task"
                            style={ui.deleteBtn}
                          >
                            ✕
                          </button>
                        </div>

                        <p
                          style={{
                            ...ui.cardTitle,
                            textDecoration:
                              task.status === 'done' ? 'line-through' : 'none',
                            color: task.status === 'done' ? '#71717a' : '#18181b',
                          }}
                        >
                          {task.title}
                        </p>

                        <div style={ui.cardFooter}>
                          <span
                            style={{
                              ...ui.priorityPill,
                              backgroundColor: pStyle.bg,
                              color: pStyle.text,
                            }}
                          >
                            {pStyle.label}
                          </span>
                          <span style={ui.dateText}>{task.date}</span>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}

const ui = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f6f5f2',
    color: '#18181b',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif',
    padding: '32px 40px',
    maxWidth: '1280px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '20px',
    marginBottom: '28px',
    paddingBottom: '20px',
    borderBottom: '1px solid #e4e2dd',
  },
  eyebrow: {
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    color: '#71717a',
    marginBottom: '4px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: '700',
    letterSpacing: '-0.02em',
    color: '#18181b',
  },
  controls: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: '#71717a',
    fontSize: '16px',
    pointerEvents: 'none',
  },
  searchInput: {
    padding: '9px 14px 9px 34px',
    borderRadius: '8px',
    border: '1px solid #dcdad3',
    backgroundColor: '#ffffff',
    fontSize: '14px',
    color: '#18181b',
    outline: 'none',
    width: '230px',
  },
  addBtn: {
    backgroundColor: '#18181b',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '9px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
  },
  creatorBar: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    backgroundColor: '#ffffff',
    padding: '14px',
    borderRadius: '12px',
    border: '1px solid #e4e2dd',
    boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
    marginBottom: '24px',
  },
  creatorInput: {
    flex: '2 1 260px',
    padding: '9px 12px',
    borderRadius: '7px',
    border: '1px solid #dcdad3',
    fontSize: '14px',
    outline: 'none',
  },
  creatorTagInput: {
    flex: '1 1 110px',
    padding: '9px 12px',
    borderRadius: '7px',
    border: '1px solid #dcdad3',
    fontSize: '14px',
    outline: 'none',
  },
  select: {
    padding: '9px 12px',
    borderRadius: '7px',
    border: '1px solid #dcdad3',
    backgroundColor: '#fafafa',
    fontSize: '14px',
    color: '#18181b',
    outline: 'none',
  },
  saveBtn: {
    backgroundColor: '#18181b',
    color: '#fff',
    border: 'none',
    borderRadius: '7px',
    padding: '9px 18px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  board: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '22px',
    alignItems: 'start',
  },
  column: {
    borderRadius: '14px',
    padding: '16px',
    border: '1.5px dashed transparent',
    transition: 'background-color 0.15s ease, border-color 0.15s ease',
    minHeight: '460px',
  },
  colHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
    padding: '0 4px',
  },
  colTitleWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  dot: {
    width: '9px',
    height: '9px',
    borderRadius: '50%',
  },
  colTitle: {
    margin: 0,
    fontSize: '14px',
    fontWeight: '700',
    color: '#27272a',
  },
  badgeCount: {
    backgroundColor: '#e4e2dd',
    color: '#52525b',
    fontSize: '12px',
    fontWeight: '700',
    padding: '2px 8px',
    borderRadius: '99px',
  },
  cardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    padding: '15px',
    border: '1px solid #e6e4df',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
    cursor: 'grab',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  tagPill: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#52525b',
    backgroundColor: '#f4f4f5',
    padding: '3px 8px',
    borderRadius: '5px',
    border: '1px solid #e4e4e7',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: '#a1a1aa',
    cursor: 'pointer',
    fontSize: '13px',
    padding: '2px 4px',
  },
  cardTitle: {
    margin: '0 0 14px 0',
    fontSize: '14.5px',
    fontWeight: '500',
    lineHeight: '1.45',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '10px',
    borderTop: '1px solid #f4f4f5',
  },
  priorityPill: {
    fontSize: '11px',
    fontWeight: '700',
    padding: '2px 8px',
    borderRadius: '4px',
  },
  dateText: {
    fontSize: '12px',
    color: '#71717a',
    fontWeight: '500',
  },
  emptySlot: {
    border: '1px dashed #d4d2cc',
    borderRadius: '10px',
    padding: '28px',
    textAlign: 'center',
    color: '#a1a1aa',
    fontSize: '13px',
  },
};