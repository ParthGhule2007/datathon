import { motion, AnimatePresence } from 'framer-motion';

const Toast = ({ type = 'info', message, onClose }) => {
  if (!message) return null;

  const styles = {
    info: 'bg-blue-600 text-white',
    success: 'bg-emerald-500 text-white',
    error: 'bg-rose-500 text-white',
    warning: 'bg-amber-500 text-black',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        className={`fixed right-4 top-4 z-50 rounded-lg px-4 py-3 ${styles[type]}`}
        role="alert"
      >
        <p className="text-sm font-semibold">{message}</p>
        <button onClick={onClose} className="mt-1 text-xs opacity-70 hover:opacity-100">Dismiss</button>
      </motion.div>
    </AnimatePresence>
  );
};

export default Toast;
