from flask import Flask, render_template, request, jsonify
import sqlite3
import os

app = Flask(__name__)


DATABASE = 'database.db'

def get_db_connection():
    """Helper function to create a database connection."""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row 
    return conn

def init_db():
    """Initialize the database and create the table if it doesn't exist."""
    conn = get_db_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS problems (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            difficulty TEXT NOT NULL,
            link TEXT,
            status TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()


init_db()



@app.route('/')
def index():
    """Render the main dashboard page."""
    return render_template('index.html')

@app.route('/api/problems', methods=['GET'])
def get_problems():
    """Fetch all problems from the database."""
    conn = get_db_connection()
    problems = conn.execute('SELECT * FROM problems').fetchall()
    conn.close()
    
    
    return jsonify([dict(row) for row in problems])

@app.route('/api/add', methods=['POST'])
def add_problem():
    """Add a new problem to the database."""
    data = request.json
    name = data.get('name')
    difficulty = data.get('difficulty')
    link = data.get('link', '')
    status = data.get('status', 'Unsolved')

    if not name or not difficulty:
        return jsonify({'error': 'Name and Difficulty are required'}), 400

    conn = get_db_connection()
    conn.execute(
        'INSERT INTO problems (name, difficulty, link, status) VALUES (?, ?, ?, ?)',
        (name, difficulty, link, status)
    )
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Problem added successfully'}), 201

@app.route('/api/delete/<int:id>', methods=['POST'])
def delete_problem(id):
    """Delete a problem by ID."""
    conn = get_db_connection()
    conn.execute('DELETE FROM problems WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Problem deleted'}), 200

@app.route('/api/update/<int:id>', methods=['POST'])
def update_status(id):
    """Toggle the status of a problem (Solved <-> Unsolved)."""
    conn = get_db_connection()
    
    problem = conn.execute('SELECT status FROM problems WHERE id = ?', (id,)).fetchone()
    
    if problem:
        new_status = 'Unsolved' if problem['status'] == 'Solved' else 'Solved'
        conn.execute('UPDATE problems SET status = ? WHERE id = ?', (new_status, id))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Status updated', 'new_status': new_status}), 200
    
    conn.close()
    return jsonify({'error': 'Problem not found'}), 404

if __name__ == '__main__':
    app.run(debug=True)