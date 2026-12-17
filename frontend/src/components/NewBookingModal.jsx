import { Modal } from "./ui";
import NewBooking from "../pages/staff/NewBooking";

/** The New booking form in a popup, so it can be opened from anywhere (e.g. the Dashboard) without leaving the page. */
export default function NewBookingModal({ onClose, onCreated }) {
  return (
    <Modal title="New booking" wide="xl" onClose={onClose}>
      <NewBooking embedded onCancel={onClose} onDone={(booking) => { onCreated?.(booking); onClose(); }} />
    </Modal>
  );
}
