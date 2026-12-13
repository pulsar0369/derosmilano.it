import * as migration_20261213_141003_initial from './20261213_141003_initial';
import * as migration_20261213_143500_menu_pdf_documents from './20261213_143500_menu_pdf_documents';

export const migrations = [
  {
    up: migration_20261213_141003_initial.up,
    down: migration_20261213_141003_initial.down,
    name: '20261213_141003_initial',
  },
  {
    up: migration_20261213_143500_menu_pdf_documents.up,
    down: migration_20261213_143500_menu_pdf_documents.down,
    name: '20261213_143500_menu_pdf_documents'
  },
];
