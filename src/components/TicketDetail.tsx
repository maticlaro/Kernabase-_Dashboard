import { useState } from "react";
import { Card, Title, Button, Select, SelectItem, Textarea } from "@tremor/react";
import type { Ticket, TicketStatus, TicketResponse } from "../lib/types";

interface TicketDetailProps {
  ticket: Ticket;
  onBack: () => void;
  onUpdateTicket: (ticket: Ticket) => void;
}

const statusOptions: { value: TicketStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TicketDetail({ ticket, onBack, onUpdateTicket }: TicketDetailProps) {
  const [responseText, setResponseText] = useState("");
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);

  const handleSubmitResponse = () => {
    if (!responseText.trim()) return;

    const newResponse: TicketResponse = {
      id: `resp-${Date.now()}`,
      ticketId: ticket.id,
      author: "Current Seller",
      authorRole: "seller",
      message: responseText.trim(),
      createdAt: new Date().toISOString(),
    };

    const updatedTicket: Ticket = {
      ...ticket,
      status,
      priority,
      updatedAt: new Date().toISOString(),
      responses: [...ticket.responses, newResponse],
    };

    onUpdateTicket(updatedTicket);
    setResponseText("");
  };

  const handleStatusChange = (newStatus: TicketStatus) => {
    setStatus(newStatus);
    const updatedTicket: Ticket = {
      ...ticket,
      status: newStatus,
      priority,
      updatedAt: new Date().toISOString(),
      responses: ticket.responses,
    };
    onUpdateTicket(updatedTicket);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ← Back to Tickets
        </button>
        <h2 className="text-xl font-bold text-gray-900">{ticket.subject}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <Title>Conversation</Title>
            <div className="mt-4 space-y-4">
              {ticket.responses.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No responses yet</p>
              ) : (
                ticket.responses.map((response) => (
                  <div
                    key={response.id}
                    className={`p-4 rounded-lg ${
                      response.authorRole === "seller"
                        ? "bg-blue-50 border border-blue-100 ml-8"
                        : "bg-gray-50 border border-gray-100 mr-8"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">
                        {response.author}
                        <span className="ml-2 text-xs text-gray-500">
                          ({response.authorRole === "seller" ? "Seller" : "Customer"})
                        </span>
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDate(response.createdAt)}
                      </span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">{response.message}</p>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card>
            <Title>Reply</Title>
            <div className="mt-4 space-y-4">
              <Textarea
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                placeholder="Type your response here..."
                rows={4}
              />
              <div className="flex justify-end">
                <Button
                  onClick={handleSubmitResponse}
                  disabled={!responseText.trim()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Send Response
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <Title>Ticket Details</Title>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer
                </label>
                <p className="text-gray-900">{ticket.customerName}</p>
                <p className="text-sm text-gray-500">{ticket.customerEmail}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <p className="text-gray-900">{ticket.category}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Created
                </label>
                <p className="text-gray-900">{formatDate(ticket.createdAt)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Updated
                </label>
                <p className="text-gray-900">{formatDate(ticket.updatedAt)}</p>
              </div>
            </div>
          </Card>

          <Card>
            <Title>Actions</Title>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <Select
                  value={status}
                  onValueChange={(value) => handleStatusChange(value as TicketStatus)}
                >
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <Select
                  value={priority}
                  onValueChange={(value) => {
                    setPriority(value as Ticket["priority"]);
                    const updatedTicket: Ticket = {
                      ...ticket,
                      status,
                      priority: value as Ticket["priority"],
                      updatedAt: new Date().toISOString(),
                      responses: ticket.responses,
                    };
                    onUpdateTicket(updatedTicket);
                  }}
                >
                  {priorityOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </Select>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
