import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const saveTicket = async (title, preview, messages) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('tickets')
    .insert([{
      user_id: user.id,
      title,
      preview: preview.substring(0, 100),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      icon_type: 'bot',
      messages: JSON.stringify(messages),
      is_pinned: false
    }])
    .select();

  if (error) {
    console.error('Error saving ticket:', error);
    return null;
  }
  return data[0].id;
};

export const updateTicketMessages = async (ticketId, messages) => {
  const { error } = await supabase
    .from('tickets')
    .update({ messages: JSON.stringify(messages) })
    .eq('id', ticketId);

  if (error) {
    console.error('Error updating ticket:', error);
  }
};

export const togglePinTicket = async (ticketId, currentPinned) => {
  const { error } = await supabase
    .from('tickets')
    .update({ is_pinned: !currentPinned })
    .eq('id', ticketId);

  if (error) {
    console.error('Error pinning ticket:', error);
  }
};

export const saveSharedChat = async (messages) => {
  const { data, error } = await supabase
    .from('shared_chats')
    .insert([{ messages: JSON.stringify(messages) }])
    .select();

  if (error) {
    console.error('Error sharing chat:', error);
    return null;
  }
  return data[0].id;
};

export const getSharedChat = async (id) => {
  const { data, error } = await supabase
    .from('shared_chats')
    .select('messages')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching shared chat:', error);
    return null;
  }
  return data?.messages || null;
};
