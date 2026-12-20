import { MessageSquare as EmptyIcon } from 'lucide-react';
import { EmptyState } from '../../common/EmptyState';
import React, { useState } from 'react';
import {
  Send,
  Users,
  Mail,
  Smartphone,
  Sparkles,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { CommunicationMessage } from '../../../types';
import { Button } from '../../common/Button';
import { DataExplorerToolbar } from '../../common/DataExplorerToolbar';
import { recordFilterOptions } from '../../common/recordFilterOptions';
import { FormField } from '../../common/FormField';
import { FormSection, FormChoiceGroup, FormSummary, FormActions } from '../../common/FormLayout';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { SelectMenu } from '../../common/SelectMenu';
import { PageMetric } from '../../common/PageMetric';
import { WorkspacePageHeader } from '../../common/WorkspacePageHeader';
import { RegisterSurface } from '../../common/RegisterSurface';
import { DrawerTableRow } from '../../common/DrawerTableRow';
import { RecordDetailDrawer, DrawerSection } from '../../common/RecordDetailDrawer';

export const CommunicationCenter: React.FC = () => {
  const { messages, students, teachers, sendMessage } = useData();
  const { currentUser } = useAuth();

  const [selectedMessage, setSelectedMessage] = useState<CommunicationMessage | null>(null);
  const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [channel, setChannel] = useState<CommunicationMessage['channel']>('SMS');
  const [targetAudience, setTargetAudience] = useState<CommunicationMessage['targetAudience']>('All Parents');
  const [targetClass, setTargetClass] = useState('Grade 4 Blue');
  const [customPhoneNumbers, setCustomPhoneNumbers] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('none');

  const visibleMessages = messages.filter((message) => {
    const search = query.trim().toLowerCase();
    return (!search || [message.subject, message.content, message.senderName, message.sentDate, message.targetAudience].some((value) => value.toLowerCase().includes(search))) && (channelFilter === 'all' || message.channel === channelFilter) && (audienceFilter === 'all' || message.targetAudience === audienceFilter) && (statusFilter === 'all' || message.status === statusFilter);
  });

  // Pre-configured templates
  const templates = [
    {
      id: 'fee_reminder',
      name: 'Fee Payment Reminder',
      audience: 'Fee Defaulters' as const,
      subject: 'Kind Reminder: Term 1 School Fee Balance',
      content:
        'Dear Parent/Guardian, please be kindly reminded to settle the outstanding school fees for your child before the upcoming examinations. For inquiries, contact finance@favourschools.sc.tz. Thank you.',
    },
    {
      id: 'break_notice',
      name: 'Term Break & School Closure',
      audience: 'All Parents' as const,
      subject: 'Term 1 Mid-Term Break Notice',
      content:
        'Dear Parents, Mid-Term break commences this Friday and classes resume on Tuesday 07 April 2026. Student academic report cards are accessible through your parent portal.',
    },
    {
      id: 'pta_meeting',
      name: 'Parent-Teacher Meeting',
      audience: 'All Parents' as const,
      subject: 'Invitation to Annual General Parent-Teacher Conference',
      content:
        'You are warmly invited to the Annual Parent-Teacher Conference on Saturday from 09:00 AM at the school main auditorium. Your presence is highly valued.',
    },
    {
      id: 'exam_schedule',
      name: 'Examination Schedule Announcement',
      audience: 'All Parents' as const,
      subject: 'Upcoming Assessment Examination Timetable',
      content:
        'Dear Parents, terminal assessments begin on Monday. Please ensure students arrive on time with complete writing stationery.',
    },
  ];

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    const tmpl = templates.find((t) => t.id === templateId);
    if (tmpl) {
      setSubject(tmpl.subject);
      setContent(tmpl.content);
      setTargetAudience(tmpl.audience);
    }
  };

  // Calculate estimated recipients
  let estimatedRecipients = 0;
  if (targetAudience === 'All Parents') {
    estimatedRecipients = students.length;
  } else if (targetAudience === 'Class Specific') {
    estimatedRecipients = students.filter((s) => s.classGrade === targetClass).length;
  } else if (targetAudience === 'All Staff') {
    estimatedRecipients = teachers.length;
  } else if (targetAudience === 'Transport Parents') {
    estimatedRecipients = students.filter((s) => s.arrangement === 'Transport').length;
  } else if (targetAudience === 'Fee Defaulters') {
    estimatedRecipients = students.filter((s) => s.outstandingBalance > 0).length;
  } else if (targetAudience === 'Custom Phone Numbers') {
    const list = customPhoneNumbers.split(/[\n,;]+/).map((n) => n.trim()).filter(Boolean);
    estimatedRecipients = list.length;
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !content) return;
    if (targetAudience === 'Custom Phone Numbers' && !customPhoneNumbers.trim()) return;

    sendMessage({
      subject,
      content,
      channel,
      targetAudience,
      targetClass: targetAudience === 'Class Specific' ? targetClass : undefined,
      customRecipients: targetAudience === 'Custom Phone Numbers' ? customPhoneNumbers : undefined,
      recipientCount: estimatedRecipients,
      senderName: currentUser.name,
      templateName: selectedTemplate !== 'none' ? templates.find((t) => t.id === selectedTemplate)?.name : undefined,
    });

    setIsComposeModalOpen(false);
    setSubject('');
    setContent('');
    setCustomPhoneNumbers('');
  };

  return (
    <div className="workspace-page space-y-5 animate-fadeIn">
      <WorkspacePageHeader title="Messages" description="Monitor school communication channels and review announcements." actions={<Button variant="primary" size="md" icon={<Send size={16} />} onClick={() => setIsComposeModalOpen(true)}>Compose</Button>} />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Message summary">
        <PageMetric label="Messages logged" value={messages.length} accent="pink" icon={<MessageSquare aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Delivered" value={messages.filter((message) => message.status === 'Delivered').length} accent="blue" icon={<CheckCircle2 aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Failed" value={messages.filter((message) => message.status === 'Failed').length} accent="yellow" icon={<AlertCircle aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
        <PageMetric label="Contacts" value={students.length + teachers.length} detail={`${students.length} parents · ${teachers.length} staff`} accent="lilac" icon={<Users aria-hidden="true" className="absolute -bottom-2 -right-2 h-14 w-14 opacity-15" />} />
      </section>

      <section className="workspace-panel flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3" aria-label="Communication gateways">
        <div className="flex items-center gap-2 text-xs text-fg-2">
          <Smartphone size={15} aria-hidden="true" className="text-emerald-600" />
          <span>NextSMS Gateway · Bearer Token Connected</span>
          <Badge variant="success" size="sm">Online</Badge>
        </div>
        <div className="flex items-center gap-2 text-xs text-fg-2">
          <Mail size={15} aria-hidden="true" />
          <span>Email · Favour Schools Mail Server</span>
          <Badge variant="success" size="sm">Active</Badge>
        </div>
      </section>

      <DataExplorerToolbar searchValue={query} onSearchChange={setQuery} searchPlaceholder="Search subject, message, sender or date..." searchAriaLabel="Search messages" filterOptions={[
        { value: channelFilter, onChange: setChannelFilter, ariaLabel: 'Channel', defaultValue: 'all', options: recordFilterOptions(messages.map((message) => message.channel), 'All channels') },
        { value: audienceFilter, onChange: setAudienceFilter, ariaLabel: 'Audience', defaultValue: 'all', options: recordFilterOptions(messages.map((message) => message.targetAudience), 'All audiences') },
        { value: statusFilter, onChange: setStatusFilter, ariaLabel: 'Status', defaultValue: 'all', options: recordFilterOptions(messages.map((message) => message.status), 'All statuses') },
      ]} />

      <section className="space-y-3">
        <div><h3 className="dashboard-heading">Dispatched message history</h3><p className="dashboard-meta mt-1">{visibleMessages.length} of {messages.length} messages · select a message to read its details.</p></div>

        {visibleMessages.length === 0 ? <EmptyState icon={EmptyIcon} title={messages.length ? 'No matching messages' : 'No messages yet'} description={messages.length ? 'Try a different search or clear the filters.' : 'Records will appear here when available.'} action={messages.length ? <Button variant="secondary" onClick={() => { setQuery(''); setChannelFilter('all'); setAudienceFilter('all'); setStatusFilter('all'); }}>Clear search and filters</Button> : <Button variant="primary" onClick={() => setIsComposeModalOpen(true)}>Compose message</Button>} /> : <RegisterSurface minWidth="900px">
          <table className="dashboard-table w-full border-0 text-left text-xs">
            <thead><tr><th className="p-3">Date &amp; time</th><th className="p-3">Subject &amp; preview</th><th className="p-3">Channel</th><th className="p-3">Target audience</th><th className="p-3 text-center">Recipients</th><th className="p-3">Sender</th><th className="p-3 text-center">Status</th></tr></thead>
            <tbody className="divide-y divide-line text-fg">{visibleMessages.map((message) => <DrawerTableRow key={message.id} label={`Open message ${message.subject}`} onOpen={() => setSelectedMessage(message)}>
              <td className="p-3 font-mono text-[11px] text-fg-3">{message.sentDate}</td>
              <td className="max-w-[20rem] p-3"><span className="block font-semibold text-fg">{message.subject}</span><span className="dashboard-meta mt-1 block truncate">{message.content}</span></td>
              <td className="p-3"><Badge variant="neutral" size="sm" dot={false}>{message.channel}</Badge></td>
              <td className="p-3">{message.targetAudience}{message.targetClass && ` (${message.targetClass})`}</td>
              <td className="p-3 text-center font-mono font-semibold tabular-nums">{message.recipientCount}</td>
              <td className="p-3 text-fg-2">{message.senderName}</td>
              <td className="p-3 text-center"><Badge variant={message.status === 'Delivered' ? 'success' : message.status === 'Failed' ? 'danger' : 'info'} size="sm">{message.status}</Badge></td>
            </DrawerTableRow>)}</tbody>
          </table>
        </RegisterSurface>}
      </section>

      <RecordDetailDrawer isOpen={!!selectedMessage} onClose={() => setSelectedMessage(null)} ariaLabel="Message details" title="Message details">
        {selectedMessage && <>
          <div className="student-record-hero"><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold tracking-tight text-fg">{selectedMessage.subject}</h2><Badge variant={selectedMessage.status === 'Delivered' ? 'success' : selectedMessage.status === 'Failed' ? 'danger' : 'info'} size="sm">{selectedMessage.status}</Badge></div><p className="mt-2 text-xs text-fg-3">{selectedMessage.sentDate} · {selectedMessage.senderName}</p></div>
          <DrawerSection title="Delivery details"><dl className="student-record-data-list"><div className="student-record-data-item"><dt>Channel</dt><dd>{selectedMessage.channel}</dd></div><div className="student-record-data-item"><dt>Audience</dt><dd>{selectedMessage.targetAudience}{selectedMessage.targetClass && ` (${selectedMessage.targetClass})`}</dd></div><div className="student-record-data-item"><dt>Recipients</dt><dd className="font-mono">{selectedMessage.recipientCount}</dd></div><div className="student-record-data-item"><dt>Template</dt><dd>{selectedMessage.templateName || 'Custom message'}</dd></div></dl></DrawerSection>
          <DrawerSection title="Message"><p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-fg-2">{selectedMessage.content}</p></DrawerSection>
        </>}
      </RecordDetailDrawer>

      {/* Compose Message Modal */}
      <Modal
        isOpen={isComposeModalOpen}
        onClose={() => setIsComposeModalOpen(false)}
        title="Compose & Dispatch Message"
        subtitle="Recipient counts and previews are automatically validated"
        maxWidth="xl"
      >
        <form onSubmit={handleSend} className="space-y-4">
          <FormSection title="Message setup" description="Choose a template, delivery channel and audience." accent="pink">
          {/* Quick Template Picker */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1">
              <Sparkles size={13} className="text-amber-500" /> Choose Pre-Made Template (Optional)
            </label>
            <SelectMenu
              value={selectedTemplate}
              onChange={handleTemplateChange}
              ariaLabel="Message template"
              className="w-full"
              options={[
                { value: 'none', label: 'Select a template or write a custom message' },
                ...templates.map((template) => ({ value: template.id, label: template.name })),
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormChoiceGroup label="Communication channel" value={channel} onChange={setChannel} options={(['SMS', 'Email', 'In-App Notice'] as CommunicationMessage['channel'][]).map((value) => ({ value, label: value }))} />

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Target Audience</label>
              <SelectMenu
                value={targetAudience}
                onChange={(value) => setTargetAudience(value as CommunicationMessage['targetAudience'])}
                ariaLabel="Target audience"
                className="w-full"
                options={[
                  { value: 'All Parents', label: `All Parents (${students.length})` },
                  { value: 'Class Specific', label: 'Parents of a specific class' },
                  { value: 'Fee Defaulters', label: `Fee Defaulters (${students.filter((student) => student.outstandingBalance > 0).length})` },
                  { value: 'Transport Parents', label: `Transport Students (${students.filter((student) => student.arrangement === 'Transport').length})` },
                  { value: 'All Staff', label: `All Teachers & Staff (${teachers.length})` },
                  { value: 'Custom Phone Numbers', label: 'Type Phone Numbers (Single or Multiple)' },
                ]}
              />
            </div>
          </div>

          {targetAudience === 'Custom Phone Numbers' && (
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Enter Recipient Phone Number(s)
              </label>
              <textarea
                required
                rows={2}
                placeholder="Type phone number (e.g. 0717801531 or 255754112233). Separate multiple numbers by comma or new line."
                value={customPhoneNumbers}
                onChange={(e) => setCustomPhoneNumbers(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-sm font-mono focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-[11px] text-stone-500 mt-1 block">
                Supports local (07XX / 06XX) or international (255XXXXXXXXX) formats.
              </span>
            </div>
          )}

          {targetAudience === 'Class Specific' && (
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Target Class</label>
              <SelectMenu
                value={targetClass}
                onChange={setTargetClass}
                ariaLabel="Target class"
                className="w-full"
                options={[
                  { value: 'Grade 4 Blue', label: 'Grade 4 Blue' },
                  { value: 'Grade 5 Green', label: 'Grade 5 Green' },
                  { value: 'Grade 6 Gold', label: 'Grade 6 Gold' },
                ]}
              />
            </div>
          )}

          </FormSection>
          <FormSection title="Message" description="Write the subject and content to send." accent="blue">
          <FormField label="Message Subject" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><input
              type="text"
              required
              placeholder="e.g. Mid-Term Break & Report Cards Notice"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          <FormField label="Message Content" labelClassName="block text-xs font-semibold text-stone-700 mb-1"><textarea
              required
              rows={4}
              placeholder="Type your announcement or reminder clearly..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-indigo-500"
            /></FormField>

          {/* Recipient Preview Box */}
          </FormSection>
          <FormSummary accent="blue" label={`Recipients via ${channel}`} value={`${estimatedRecipients} Contacts`} />

          <FormActions>
            <Button type="button" variant="outline" onClick={() => setIsComposeModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={<Send size={15} />}>
              Dispatch Message
            </Button>
          </FormActions>
        </form>
      </Modal>
    </div>
  );
};
