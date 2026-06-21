import { Card, Title } from "@tremor/react";
import type { Ticket, TicketStatus } from "../lib/types";

interface TicketListProps {
  tickets: Ticket[];
  onSelectTicket: (ticket: Ticket) => void;
}

const statusConfig: Record<TicketStatus, { label: string; color: string }> = {
  open: { label: "Open", color: "blue" },
  in_progress: { label: "In Progress", color: "yellow" },
  resolved: { label: "Resolved", color: "emerald" },
  closed: { label: "Closed", color: "gray" },
};

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "gray" },
  medium: { label: "Medium", color: "blue" },
  high: { label: "High", color: "orange" },
  urgent: { label: "Urgent", color: "red" },
};

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TicketList({ tickets, onSelectTicket }: TicketListProps) {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <Title>Support Tickets</Title>
        <span className="text-sm text-gray-500">{tickets.length} total</span>
      </div>
      
      {tickets.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No tickets found
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => {
            const status = statusConfig[ticket.status];
            const priority = priorityConfig[ticket.priority];
            const lastResponse = ticket.responses[ticket.responses.length - 1];
            const hasNewResponse = lastResponse && lastResponse.authorRole === 'customer';
            
            return (
              <div
                key={ticket.id}
                onClick={() => onSelectTicket(ticket)}
                className={`p-4 rounded-lg border cursor-pointer transition-colors hover:bg-gray-50 ${
                  hasNewResponse ? 'border-blue-200 bg-blue-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 truncate">
                        {ticket.subject}
                      </span>
                      {hasNewResponse && (
                        <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                          New Reply
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{ticket.customerName}</span>
                      <span>•</span>
                      <span>{ticket.category}</span>
                      <span>•</span>
                      <span>{formatDate(ticket.createdAt)}</span>
                    </div>
                    {lastResponse && (
                      <p className="mt-2 text-sm text-gray-600 truncate">
                        {lastResponse.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        priority.color === 'red' ? 'bg-red-100 text-red-800' :
                        priority.color === 'orange' ? 'bg-orange-100 text-orange-800' :
                        priority.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {priority.label}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        status.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                        status.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                        status.color === 'emerald' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {status.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
