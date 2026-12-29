import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import NotificationsPage from './NotificationsPage';

vi.mock('../components/Navbar', () => ({ default: () => null }));

const id = 'resident-1';
const notification = { _id: 'notice-1', title: 'New rule', message: 'Quiet hours', createdAt: '2026-12-29T00:00:00Z', readBy: [] };
const ok = (body) => ({ ok: true, json: async () => body });
const fail = () => ({ ok: false, status: 500 });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('token', 'test-token');
  localStorage.setItem('user', JSON.stringify({ id }));
});
afterEach(() => vi.unstubAllGlobals());

describe('notification read status', () => {
  it('renders notifications already read by the logged-in user as read', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(ok([{ ...notification, readBy: [id] }])));
    render(<NotificationsPage />);
    expect(await screen.findByText('New rule')).toBeInTheDocument();
    expect(screen.queryByTitle('Mark as read')).not.toBeInTheDocument();
  });

  it('refreshes and hides the read button after marking a notification read', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(ok([notification]))
      .mockResolvedValueOnce(ok({ ...notification, readBy: [id] }))
      .mockResolvedValueOnce(ok([{ ...notification, readBy: [id] }]));
    vi.stubGlobal('fetch', fetchMock);
    render(<NotificationsPage />);
    fireEvent.click(await screen.findByTitle('Mark as read'));
    await waitFor(() => expect(screen.queryByTitle('Mark as read')).not.toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/notifications\/notice-1\/read$/), expect.objectContaining({ method: 'PUT', headers: { Authorization: 'Bearer test-token' } }));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('marks every visible notification read after a successful mark-all request', async () => {
    const other = { ...notification, _id: 'notice-2', title: 'New announcement' };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(ok([notification, other]))
      .mockResolvedValueOnce(ok({ message: 'All notifications marked as read' }))
      .mockResolvedValueOnce(ok([notification, other].map(item => ({ ...item, readBy: [id] }))));
    vi.stubGlobal('fetch', fetchMock);
    render(<NotificationsPage />);
    await screen.findByText('New announcement');
    fireEvent.click(screen.getByRole('button', { name: 'Mark all as read' }));
    await waitFor(() => expect(screen.queryAllByTitle('Mark as read')).toHaveLength(0));
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/notifications\/read-all$/), expect.objectContaining({ method: 'PUT' }));
  });

  it('shows a failed read update instead of pretending it succeeded', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(ok([notification])).mockResolvedValueOnce(fail());
    vi.stubGlobal('fetch', fetchMock);
    render(<NotificationsPage />);
    fireEvent.click(await screen.findByTitle('Mark as read'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to mark notification as read');
    expect(screen.getByTitle('Mark as read')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows an error instead of an empty-state success after a failed load', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fail()));
    render(<NotificationsPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch notifications');
    expect(screen.queryByText("You're all caught up!")).not.toBeInTheDocument();
  });
});
