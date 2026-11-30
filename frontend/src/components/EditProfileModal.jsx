import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function EditProfileModal() {
  const { profileModalOpen, setProfileModalOpen, currentUser, updateProfile } = useApp();

  const [university, setUniversity] = useState('');
  const [year, setYear] = useState('');
  const [courseRole, setCourseRole] = useState('');
  const [github, setGithub] = useState('');
  const [avatar, setAvatar] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setUniversity(currentUser.university || '');
      setYear(currentUser.year || '');
      setCourseRole(currentUser.course || '');
      setGithub(currentUser.github || '');
      setAvatar(currentUser.avatar || '');
    }
  }, [currentUser]);

  if (!profileModalOpen) return null;

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    await updateProfile({
      university: university.trim(),
      year: year.trim(),
      course: courseRole.trim(),
      github: github.replace(/^@/, '').trim(),
      avatar
    });
    setIsSaving(false);
  };

  return (
    <dialog
      id="profile-dialog"
      open
      style={{
        position: 'fixed',
        inset: 0,
        margin: 'auto',
        zIndex: 9999,
        border: 'none',
        background: 'transparent',
        padding: 0
      }}
    >
      <div className="modal-backdrop" onClick={() => setProfileModalOpen(false)}></div>
      <form id="profile-form" className="dialog-content" onSubmit={handleSubmit} style={{ position: 'relative', zIndex: 1 }}>
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">Account details</p>
            <h2 id="profile-dialog-title">Edit profile</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={() => setProfileModalOpen(false)}
            aria-label="Close edit profile dialog"
          >
            &times;
          </button>
        </div>

        <div className="profile-photo-editor">
          <div
            id="profile-photo-preview"
            className="profile-avatar profile-avatar-large"
            aria-label="Profile photo preview"
            style={{
              backgroundImage: avatar ? `url(${avatar})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            {!avatar && (currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U')}
          </div>
          <label className="profile-upload">
            Profile Photo
            <input
              id="profile-photo-input"
              name="photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
            />
          </label>
          <p className="profile-upload-note">Choose a JPG, PNG, or other image from your computer.</p>
        </div>

        <div className="profile-form-grid">
          <label>
            University
            <input
              name="university"
              type="text"
              maxLength="120"
              placeholder="e.g. State University"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
            />
          </label>
          <label>
            Year
            <input
              name="year"
              type="text"
              maxLength="40"
              placeholder="e.g. 3rd year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            />
          </label>
          <label className="profile-course-field">
            Course / Role
            <input
              name="courseRole"
              type="text"
              maxLength="120"
              placeholder="e.g. Computer Science"
              value={courseRole}
              onChange={(e) => setCourseRole(e.target.value)}
            />
          </label>
          <label className="profile-github-field">
            GitHub Username <span className="optional">optional</span>
            <input
              name="github"
              type="text"
              maxLength="60"
              placeholder="e.g. octocat (without @)"
              value={github}
              onChange={(e) => setGithub(e.target.value)}
            />
          </label>
        </div>

        <div className="dialog-actions">
          <button
            type="button"
            className="button secondary-button"
            onClick={() => setProfileModalOpen(false)}
          >
            Cancel
          </button>
          <button type="submit" className="button slate-button" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
