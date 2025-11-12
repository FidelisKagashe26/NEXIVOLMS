import React, { useState } from 'react';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import type { SendRequestPayload } from '../types';
import type { Option } from '../../../components/ui/Select';

const channelOptions: Option[] = [
  { value: 'SMS', label: 'SMS' },
  { value: 'EMAIL', label: 'Email' },
];

interface Props {
  initial?: Partial<SendRequestPayload>;
  submitting?: boolean;
  onSubmit(values: SendRequestPayload): Promise<void> | void;
}

const SendNotificationForm: React.FC<Props> = ({ initial, submitting, onSubmit }) => {
  const [to, setTo] = useState(initial?.to ?? '');
  const [channel, setChannel] = useState(initial?.channel ?? 'SMS');
  const [templateCode, setTemplateCode] = useState(initial?.template_code ?? '');
  const [subject, setSubject] = useState(initial?.subject ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const [paramsJSON, setParamsJSON] = useState(
    initial?.params ? JSON.stringify(initial.params, null, 2) : ''
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    let params: Record<string, unknown> | undefined;
    if (paramsJSON.trim()) {
      try {
        params = JSON.parse(paramsJSON);
      } catch {
        alert('Params must be valid JSON.');
        return;
      }
    }
    onSubmit({
      to,
      channel,
      template_code: templateCode || undefined,
      subject: subject || undefined,
      body: body || undefined,
      params,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="To" value={to} onChange={(e) => setTo(e.target.value)} required />
        <Select
          label="Channel"
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          options={channelOptions}
        />
        <Input
          label="Template Code (optional)"
          value={templateCode}
          onChange={(e) => setTemplateCode(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Subject (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <label className="block">
          <span className="block text-sm text-gray-600 mb-1">Body (optional)</span>
          <textarea
            value={body ?? ''}
            onChange={(e) => setBody(e.target.value)}
            className="w-full border rounded px-3 py-2 min-h-[120px]"
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-sm text-gray-600 mb-1">Params JSON (optional)</span>
        <textarea
          value={paramsJSON}
          onChange={(e) => setParamsJSON(e.target.value)}
          placeholder='e.g. {"name":"Asha","amount":50000}'
          className="w-full border rounded px-3 py-2 min-h-[140px] font-mono text-sm"
        />
      </label>

      <Button type="submit" disabled={submitting}>
        {submitting ? 'Sending…' : 'Send'}
      </Button>
    </form>
  );
};

export default SendNotificationForm;
