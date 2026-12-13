import * as migration_20261213_141003_initial from './20261213_141003_initial';
import * as migration_20261213_143500_menu_pdf_documents from './20261213_143500_menu_pdf_documents';
import * as migration_20261213_152142_whatsapp_contact from './20261213_152142_whatsapp_contact';
import * as migration_20261213_154610_whatsapp_toggle from './20261213_154610_whatsapp_toggle';

export const migrations = [
  {
    up: migration_20261213_141003_initial.up,
    down: migration_20261213_141003_initial.down,
    name: '20261213_141003_initial',
  },
  {
    up: migration_20261213_143500_menu_pdf_documents.up,
    down: migration_20261213_143500_menu_pdf_documents.down,
    name: '20261213_143500_menu_pdf_documents',
  },
  {
    up: migration_20261213_152142_whatsapp_contact.up,
    down: migration_20261213_152142_whatsapp_contact.down,
    name: '20261213_152142_whatsapp_contact',
  },
  {
    up: migration_20261213_154610_whatsapp_toggle.up,
    down: migration_20261213_154610_whatsapp_toggle.down,
    name: '20261213_154610_whatsapp_toggle'
  },
];
