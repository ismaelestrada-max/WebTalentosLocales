import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { X, Send, DollarSign, CheckCircle, XCircle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Message, Agreement, Talent } from "@shared/schema";

interface ChatModalProps {
  currentUserId: string;
  otherUserId: string;
  talentId: string;
  onClose: () => void;
}

export default function ChatModal({ currentUserId, otherUserId, talentId, onClose }: ChatModalProps) {
  const { toast } = useToast();
  const [messageText, setMessageText] = useState("");
  const [showAgreement, setShowAgreement] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [agreementMessage, setAgreementMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: talent } = useQuery<Talent>({
    queryKey: [`/api/talents/${talentId}`],
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: [`/api/messages/${currentUserId}/${otherUserId}`],
    refetchInterval: 3000,
  });

  const { data: agreements = [] } = useQuery<Agreement[]>({
    queryKey: [`/api/agreements/${currentUserId}/${otherUserId}`],
    refetchInterval: 3000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/messages", {
        senderId: currentUserId,
        receiverId: otherUserId,
        content,
      });
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: [`/api/messages/${currentUserId}/${otherUserId}`] });
    },
  });

  const createAgreementMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/agreements", {
        senderId: currentUserId,
        receiverId: otherUserId,
        talentId: talentId,
        offerAmount: parseFloat(offerAmount),
        message: agreementMessage || null,
      });
    },
    onSuccess: () => {
      toast({
        title: "Propuesta enviada",
        description: "Tu propuesta de precio ha sido enviada al talento.",
      });
      setOfferAmount("");
      setAgreementMessage("");
      setShowAgreement(false);
      queryClient.invalidateQueries({ queryKey: [`/api/agreements/${currentUserId}/${otherUserId}`] });
    },
  });

  const updateAgreementMutation = useMutation({
    mutationFn: async ({ agreementId, status, counterOffer }: { agreementId: string; status: string; counterOffer?: number }) => {
      return apiRequest("PATCH", `/api/agreements/${agreementId}/status`, {
        status,
        counterOffer,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/agreements/${currentUserId}/${otherUserId}`] });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim()) {
      sendMessageMutation.mutate(messageText);
    }
  };

  const handleCreateAgreement = (e: React.FormEvent) => {
    e.preventDefault();
    if (offerAmount && parseFloat(offerAmount) > 0) {
      createAgreementMutation.mutate();
    }
  };

  const handleAcceptAgreement = (agreementId: string) => {
    updateAgreementMutation.mutate({ agreementId, status: "accepted" });
    toast({
      title: "Acuerdo aceptado",
      description: "Has aceptado el acuerdo. Ahora pueden coordinar los detalles.",
    });
  };

  const handleRejectAgreement = (agreementId: string) => {
    updateAgreementMutation.mutate({ agreementId, status: "rejected" });
    toast({
      title: "Acuerdo rechazado",
      description: "Has rechazado el acuerdo.",
      variant: "destructive",
    });
  };

  const handleCounterOffer = (agreementId: string, counterAmount: number) => {
    updateAgreementMutation.mutate({ 
      agreementId, 
      status: "counter_offered",
      counterOffer: counterAmount 
    });
    toast({
      title: "Contraoferta enviada",
      description: `Has enviado una contraoferta de S/ ${counterAmount.toFixed(2)}`,
    });
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const latestAgreement = agreements.length > 0 ? agreements[0] : null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1100] p-4"
      onClick={handleBackdropClick}
      data-testid="modal-chat"
    >
      <div className="bg-card rounded-xl max-w-2xl w-full h-[600px] shadow-2xl flex flex-col">
        <div className="p-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-primary/10 to-primary/5">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-primary" />
            <div>
              <h2 className="text-lg font-semibold" data-testid="text-chat-title">
                Chat con {talent?.nombre}
              </h2>
              <p className="text-sm text-muted-foreground">{talent?.oficio}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAgreement(!showAgreement)}
              data-testid="button-toggle-agreement"
            >
              <DollarSign className="w-4 h-4 mr-1" />
              Acuerdo
            </Button>
            <button
              onClick={onClose}
              data-testid="button-close-chat"
              className="text-muted-foreground hover:text-foreground w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {showAgreement && (
          <div className="p-4 border-b border-border bg-secondary/20">
            {latestAgreement && latestAgreement.status === "pending" ? (
              <div className="space-y-3" data-testid="agreement-pending">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">
                      {latestAgreement.senderId === currentUserId ? "Tu propuesta:" : "Propuesta recibida:"}
                    </p>
                    <p className="text-2xl font-bold text-primary">
                      S/ {latestAgreement.offerAmount.toFixed(2)}
                    </p>
                    {latestAgreement.message && (
                      <p className="text-sm text-muted-foreground mt-1">{latestAgreement.message}</p>
                    )}
                  </div>
                  {latestAgreement.senderId !== currentUserId && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleAcceptAgreement(latestAgreement.id)}
                        data-testid="button-accept-agreement"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Aceptar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const counter = prompt("Ingresa tu contraoferta:");
                          if (counter && parseFloat(counter) > 0) {
                            handleCounterOffer(latestAgreement.id, parseFloat(counter));
                          }
                        }}
                        data-testid="button-counter-offer"
                      >
                        Contraofertar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejectAgreement(latestAgreement.id)}
                        data-testid="button-reject-agreement"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Rechazar
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : latestAgreement && latestAgreement.status === "counter_offered" ? (
              <div className="space-y-3" data-testid="agreement-counter-offered">
                <p className="font-semibold">Contraoferta:</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Propuesta original:</p>
                    <p className="text-lg font-semibold line-through">S/ {latestAgreement.offerAmount.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground mt-2">Contraoferta:</p>
                    <p className="text-2xl font-bold text-primary">S/ {latestAgreement.counterOffer?.toFixed(2)}</p>
                  </div>
                  {latestAgreement.receiverId === currentUserId && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleAcceptAgreement(latestAgreement.id)}
                        data-testid="button-accept-counter-offer"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Aceptar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejectAgreement(latestAgreement.id)}
                        data-testid="button-reject-counter-offer"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Rechazar
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : latestAgreement && latestAgreement.status === "accepted" ? (
              <div className="flex items-center gap-2 text-green-600" data-testid="agreement-accepted">
                <CheckCircle className="w-5 h-5" />
                <div>
                  <p className="font-semibold">Acuerdo aceptado</p>
                  <p className="text-sm">Precio acordado: S/ {latestAgreement.counterOffer || latestAgreement.offerAmount}</p>
                </div>
              </div>
            ) : latestAgreement && latestAgreement.status === "rejected" ? (
              <div className="flex items-center gap-2 text-destructive" data-testid="agreement-rejected">
                <XCircle className="w-5 h-5" />
                <p className="font-semibold">Acuerdo rechazado</p>
              </div>
            ) : (
              <form onSubmit={handleCreateAgreement} className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">Ofrecer tu precio</label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        placeholder="0.00"
                        className="text-lg font-semibold"
                        data-testid="input-offer-amount"
                      />
                    </div>
                    <span className="text-sm text-muted-foreground">S/</span>
                  </div>
                  {talent?.precioHora && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Precio recomendado: S/ {talent.precioHora}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Mensaje (opcional)</label>
                  <Input
                    value={agreementMessage}
                    onChange={(e) => setAgreementMessage(e.target.value)}
                    placeholder="Describe el trabajo o agrega detalles..."
                    data-testid="input-agreement-message"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={!offerAmount || parseFloat(offerAmount) <= 0}
                  data-testid="button-send-offer"
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Enviar propuesta
                </Button>
              </form>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messagesLoading ? (
            <div className="text-center text-muted-foreground">Cargando mensajes...</div>
          ) : messages.length === 0 ? (
            <div className="text-center text-muted-foreground" data-testid="text-no-messages">
              No hay mensajes aún. ¡Inicia la conversación!
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.senderId === currentUserId ? "justify-end" : "justify-start"}`}
                data-testid={`message-${msg.id}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-3 ${
                    msg.senderId === currentUserId
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(msg.createdAt!).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="p-4 border-t border-border">
          <div className="flex gap-2">
            <Input
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="flex-1"
              data-testid="input-message"
            />
            <Button
              type="submit"
              disabled={!messageText.trim() || sendMessageMutation.isPending}
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
