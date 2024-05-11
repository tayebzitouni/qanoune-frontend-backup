import Link from 'next/link';

import Header from '@/api/models/header';


interface Props {
  headers: Header[];
}

const ContentTable = ({ headers }: Props) => {
return (
  <div className='col-lg-4'>
    <div className='blog-sidebar'>
      <div className='widget sidebar_widget widget_categorie'>
        <div className='widget_title'>
          <h3 className='f_p f_size_20 t_color3'>Table des matières</h3>
            <div className='border_bottom'></div>
        </div>
  <ol>
      {headers.map((h, idx) => (
        <li key={idx}>
          <Link href={`#${h.id}`}>{h.text}</Link>
        </li>
      ))}
  </ol>
      </div>
    </div>
</div>
);
};

export default ContentTable;
