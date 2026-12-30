{user && isAdmin && (
  <>
    <Link to="/admin" className={linkClass('/admin')}>Admin</Link>
    <Link to="/leaderboard" className={linkClass('/leaderboard')}>Leaderboard</Link>
    <Link to="/notices" className={linkClass('/notices')}>Notices</Link>
    <Link to="/courses" className={linkClass('/courses')}>Courses</Link>
    <Link to="/placements" className={linkClass('/placements')}>Placements</Link>
    <Link to="/projects" className={linkClass('/projects')}>Projects</Link>
  </>
)}

{user && !isAdmin && (
  <>
    <Link to="/dashboard" className={linkClass('/dashboard')}>Dashboard</Link>
    <Link to="/sheets" className={linkClass('/sheets')}>Sheets</Link>
    <Link to="/problems" className={linkClass('/problems')}>Problems</Link>
    <Link to="/leaderboard" className={linkClass('/leaderboard')}>Leaderboard</Link>
    <Link to="/notices" className={linkClass('/notices')}>Notices</Link>
    <Link to="/courses" className={linkClass('/courses')}>Courses</Link>
    <Link to="/placements" className={linkClass('/placements')}>Placements</Link>
    <Link to="/projects" className={linkClass('/projects')}>Projects</Link>
  </>
)}