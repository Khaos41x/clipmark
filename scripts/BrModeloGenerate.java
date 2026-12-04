import controlador.*;
import controlador.apoios.GuardaPadraoBrM;
import diagramas.logico.*;
import diagramas.conceitual.Texto;
import desenho.FormaElementar;
import desenho.preAnyDiagrama.PreTexto;
import java.io.*;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.awt.*;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import java.util.*;

/** Adapter to the unmodified, official brModelo JAR. No reimplementation of its native format. */
public class BrModeloGenerate {
  static Map<String,Tabela> tables = new LinkedHashMap<>();
  static Map<String,Campo> fields = new LinkedHashMap<>();
  static Map<String,Constraint> constraints = new LinkedHashMap<>();
  static Map<String,String> types = new LinkedHashMap<>();
  static int canvasHeight = 1470;
  static Map<String,LogicoLinha> lines = new LinkedHashMap<>();
  static Editor editor;
  static DiagramaLogico diagram;
  static String decode(String text) { return new String(Base64.getDecoder().decode(text), StandardCharsets.UTF_8); }
  static String[] split(String line) {
    String[] cells=line.split("\t",-1);
    for(int i=1;i<cells.length;i++) cells[i]=decode(cells[i]);
    return cells;
  }
  static Texto text(String content,int x,int y,int width,int height,int size) {
    Texto note=new Texto(diagram);
    note.setTexto(content); note.setFont(new Font("Arial",Font.PLAIN,size));
    note.setTipo(PreTexto.TipoTexto.tpEmBranco);note.setSombra(false);note.setAlfa(1f);
    note.setCentrarVertical(false);note.setAlinhamentoByInt(1);
    note.SetBounds(x,y,width,height);return note;
  }
  static int[] position(String table) {
    return switch(table) {
      case "auth.users" -> new int[]{30,780,610};
      case "perfis" -> new int[]{30,350,610};
      case "colecoes" -> new int[]{800,100,610};
      case "videos" -> new int[]{1600,100,670};
      case "historico" -> new int[]{800,550,610};
      case "anotacoes" -> new int[]{800,1000,610};
      default -> throw new IllegalArgumentException(table);
    };
  }

  static void table(String[] r) {
    String name=r[1]; Tabela t=new Tabela(diagram);t.setTexto(name);
    t.setFont(new Font("Arial",Font.PLAIN,26));t.setGradiente(false);t.setAlfa(0f);
    t.setMostrarConstraints(false);t.setAutosize(false);
    int[] p=position(name); t.SetBounds(p[0],p[1],p[2],100);tables.put(name,t);
  }
  static void column(String[] r) {
    String table=r[1],name=r[2],type=r[3],nullable=r[4];
    Campo c=tables.get(table).Add(name);
    String declaration=type+(nullable.equals("true")?" NULL":" NOT NULL");
    c.setTipo(declaration);c.setComplemento(r[5]);c.setDicionario(r[6]);
    fields.put(table+"."+name,c);types.put(table+"."+name,declaration);
  }
  static void key(String[] r) {
    String table=r[1],name=r[2],kind=r[3];
    Constraint k=new Constraint(tables.get(table));
    k.setTipo(kind.equals("p")?Constraint.CONSTRAINT_TIPO.tpPK:Constraint.CONSTRAINT_TIPO.tpUNIQUE);
    k.setNome(name);k.setNomeada(true);k.setDicionario(r[5]);
    for(String col:r[4].split(",")) {
      Campo c=fields.get(table+"."+col);k.Add(c,null);
      if(kind.equals("p"))c.SetKey(true);else if(r[4].split(",").length==1)c.SetUnique(true);
    }
    constraints.put(name,k);
  }
  static void foreignKey(String[] r) {
    String table=r[1],name=r[2],target=r[4];
    String[] columns=r[3].split(","),targets=r[5].split(",");
    Tabela child=tables.get(table),parent=tables.get(target);
    Constraint origin=null;
    for(Constraint c:parent.getConstraints()) {
      java.util.List<Campo> a=c.getCamposDeOrigem();
      if(a.size()!=targets.length)continue;
      boolean equal=true;for(int i=0;i<targets.length;i++)equal &= a.get(i).getTexto().equals(targets[i]);
      if(equal){origin=c;break;}
    }
    if(origin==null)throw new IllegalStateException("Referenced key not found: "+name);
    LogicoLinha line=new LogicoLinha(diagram);
    int[] cp=position(table), pp=position(target);
    Point pa=new Point(cp[0]+cp[2]/2,cp[1]+40),pb=new Point(pp[0]+pp[2]/2,pp[1]+40);
    if(target.equals("auth.users")){pa=new Point(cp[0]+300,cp[1]);pb=new Point(pp[0]+300,parent.getTopHeight());}
    else if(table.equals("colecoes") && target.equals("perfis")){pa=new Point(cp[0]+500,cp[1]);pb=new Point(pp[0]+500,parent.getTopHeight());}
    else if(table.equals("historico") && target.equals("videos")){pa=new Point(cp[0]+360,cp[1]);pb=new Point(pp[0]+360,parent.getTopHeight());}
    else if(table.equals("anotacoes") && target.equals("videos")){pa=new Point(cp[0],cp[1]+190);pb=new Point(pp[0]+pp[2],pp[1]+190);}
    else {pa=new Point(cp[0],cp[1]+70);pb=new Point(pp[0]+pp[2],pp[1]+70);}
    Point[] route;
    if(target.equals("auth.users")) route=new Point[]{new Point(330,child.getTopHeight()),new Point(330,780)};
    else if(table.equals("colecoes")) route=new Point[]{new Point(800,200),new Point(680,200),new Point(680,400),new Point(640,400)};
    else if(table.equals("videos")&&target.equals("perfis")) route=new Point[]{new Point(1900,100),new Point(1900,40),new Point(300,40),new Point(300,350)};
    else if(table.equals("videos")) route=new Point[]{new Point(1600,210),new Point(1410,210)};
    else if(table.equals("historico")&&target.equals("perfis")) route=new Point[]{new Point(800,650),new Point(720,650),new Point(720,470),new Point(640,470)};
    else if(table.equals("historico")) route=new Point[]{new Point(1410,650),new Point(1500,650),new Point(1500,450),new Point(1600,450)};
    else if(target.equals("perfis")) route=new Point[]{new Point(800,1100),new Point(680,1100),new Point(680,510),new Point(640,510)};
    else route=new Point[]{new Point(1410,1100),new Point(1540,1100),new Point(1540,540),new Point(1600,540)};
    line.setInteligente(false);
    line.Inicie(route.length-2,route[0],route[route.length-1]);
    line.getPontaA().LigarA(child);line.getPontaB().LigarA(parent);
    for(int i=0;i<route.length;i++)line.getPontos().get(i).setCentro(route[i]);
    line.OrganizeLinha();line.reSetBounds();line.PrepareCardinalidade();
    line.getCardA().setCard(r[8].equals("true")?1:3);line.getCardB().setCard(r[7].equals("true")?1:0);
    line.getCardA().setPapel("");line.getCardB().setPapel("");lines.put(name,line);
    Constraint k=new Constraint(child);k.setTipo(Constraint.CONSTRAINT_TIPO.tpFK);k.setNome(name);k.setNomeada(true);
    for(int i=0;i<columns.length;i++) {
      Campo dest=fields.get(table+"."+columns[i]),orig=fields.get(target+"."+targets[i]);
      dest.SetFkey(true);k.Add(orig,dest,line,origin);
    }
    k.setDicionario(r[6]);constraints.put(name,k);
  }
  static void render(Diagrama d,Path output) throws Exception {
    int width=2320,height=canvasHeight,scale=3;
    BufferedImage image=new BufferedImage(width*scale,height*scale,BufferedImage.TYPE_INT_RGB);
    Graphics2D g=image.createGraphics();g.setColor(Color.WHITE);g.fillRect(0,0,image.getWidth(),image.getHeight());
    g.scale(scale,scale);d.ExternalPaint(g);g.dispose();ImageIO.write(image,"png",output.toFile());
  }
  public static void main(String[] args) throws Exception {
    if(args.length<2)throw new IllegalArgumentException("input.tsv output-prefix");
    java.util.List<String[]> rows=new ArrayList<>();for(String line:Files.readAllLines(Path.of(args[0]),StandardCharsets.UTF_8))if(!line.isBlank())rows.add(split(line));
    Editor previousEditor=new Editor();javax.swing.JMenu pm=new javax.swing.JMenu();pm.add(new javax.swing.JMenuItem());pm.add(new javax.swing.JMenuItem());previousEditor.setMenuRecente(pm);
    if(Diagrama.LoadFromFile(new File("C:/Users/2ln0g0tt7bkehifl/Documents/Codex/2026-12-02/clipmark-miss-o-de-desenvolvimento-desenvolva/outputs/der-logico.brM3"),previousEditor)==null)throw new IllegalStateException("Arquivo nativo anterior inválido");
    editor=new Editor();diagram=new DiagramaLogico(editor);diagram.setNome("ClipMark — DER lógico");editor.diagramaAtual=diagram;
    diagram.setFont(new Font("Arial",Font.PLAIN,26));
    diagram.isCarregando=true;
    for(String[] r:rows)if(r[0].equals("T"))table(r);
    for(String[] r:rows)if(r[0].equals("C"))column(r);
    for(Tabela t:tables.values()) {int[] p=position(t.getTexto());t.SetBounds(p[0],p[1],p[2],52+40*t.getCampos().size());t.Reenquadre();}
    for(String[] r:rows)if(r[0].equals("K"))key(r);
    for(String[] r:rows)if(r[0].equals("F"))foreignKey(r);
    // Constraint.Add copies the referenced type. Restore destination nullability from the catalog.
    for(Map.Entry<String,String> entry:types.entrySet())fields.get(entry.getKey()).setTipo(entry.getValue());
    for(Campo c:fields.values())c.SetUnique(false);
    for(String[] row:rows)if(row[0].equals("F")){
      LogicoLinha line=lines.get(row[2]);
      line.getCardA().setCard(line.getCardA().StringToCard(row[8].equals("true")?"(0,1)":"(0,n)"));
      line.getCardB().setCard(line.getCardB().StringToCard(row[7].equals("true")?"(0,1)":"(1,1)"));
      line.getCardA().setFont(new Font("Arial",Font.PLAIN,26));line.getCardB().setFont(new Font("Arial",Font.PLAIN,26));
      int[] a,b;
      if(row[4].equals("auth.users")){a=new int[]{260,550};b=new int[]{260,750};}
      else if(row[1].equals("colecoes")){a=new int[]{745,180};b=new int[]{695,380};}
      else if(row[1].equals("videos")&&row[4].equals("perfis")){a=new int[]{1840,75};b=new int[]{350,320};}
      else if(row[1].equals("videos")){a=new int[]{1550,190};b=new int[]{1460,190};}
      else if(row[1].equals("historico")&&row[4].equals("perfis")){a=new int[]{745,630};b=new int[]{690,450};}
      else if(row[1].equals("historico")){a=new int[]{1460,630};b=new int[]{1550,430};}
      else if(row[4].equals("perfis")){a=new int[]{745,1080};b=new int[]{690,535};}
      else {a=new int[]{1460,1080};b=new int[]{1550,565};}
      line.getCardA().setMovimentacaoManual(true);line.getCardB().setMovimentacaoManual(true);
      line.getCardA().SetBounds(a[0]-45,a[1]-15,90,40);line.getCardB().SetBounds(b[0]-45,b[1]-15,90,40);

    }
    for(Map.Entry<String,String> entry:types.entrySet())fields.get(entry.getKey()).setTipo(entry.getValue());
    text("LEGENDA E RESTRIÇÕES\nPK: chave primária. FK: chave estrangeira.\nNULL: opcional; NOT NULL: obrigatório.\ntimestamptz: timestamp with time zone.\n\nUNIQUE (grupos, não colunas isoladas):\ncolecoes: (id, proprietario_id)\nvideos: (id, proprietario_id) e\n   (proprietario_id, youtube_id)\nhistorico: (video_id, proprietario_id)\n\nFKs compostas incluem proprietario_id.\nDetalhamento: dicionário e SQL integral.\n\nauth.users é dependência externa.\nO trigger novo_usuario cria o perfil.\nA FK admite 0..1 perfil por identidade.",1600,800,670,620,24);
    diagram.isCarregando=false;
    Path prefix=Path.of(args[1]);Files.createDirectories(prefix.toAbsolutePath().getParent());
    Path nativePath=Path.of(args[1]+".brM3");
    GuardaPadraoBrM envelope=new GuardaPadraoBrM(diagram);envelope.versaoDiagrama=diagram.getVersao();
    try(ObjectOutputStream out=new ObjectOutputStream(Files.newOutputStream(nativePath))){out.writeObject(envelope);}
    // Reopen with the application's own loader, not a separate parser.
    Editor reader=new Editor(); javax.swing.JMenu recent=new javax.swing.JMenu(); recent.add(new javax.swing.JMenuItem()); recent.add(new javax.swing.JMenuItem()); reader.setMenuRecente(recent);
    Diagrama reopened=Diagrama.LoadFromFile(nativePath.toFile(),reader);
    if(reopened==null){ for(var log:util.BrLogger.Logs)System.err.println(log); System.exit(2); }
    int tableCount=0,columnCount=0,fkCount=0;
    for(FormaElementar f:reopened.getListaDeItens())if(f instanceof Tabela t){tableCount++;columnCount+=t.getCampos().size();for(Constraint c:t.getConstraints())if(c.getTipo()==Constraint.CONSTRAINT_TIPO.tpFK)fkCount++;}
    if(tableCount!=tables.size()||columnCount!=fields.size())throw new IllegalStateException("Round-trip changed tables or columns");
    Map<String,Tabela> reopenedTables=new LinkedHashMap<>();
    for(FormaElementar f:reopened.getListaDeItens())if(f instanceof Tabela t)reopenedTables.put(t.getTexto(),t);
    for(String[] r:rows)if(r[0].equals("C")) {
      Tabela t=reopenedTables.get(r[1]);
      if(t==null)throw new IllegalStateException("Missing table after round-trip: "+r[1]);
      Campo c=t.getCampos().stream().filter(v->v.getTexto().equals(r[2])).findFirst().orElseThrow();
      String expected=r[3]+(r[4].equals("true")?" NULL":" NOT NULL");
      if(!c.getTipo().equals(expected))throw new IllegalStateException("Type/nullability mismatch: "+r[1]+"."+r[2]);
    }
    for(String[] r:rows)if(r[0].equals("K")||r[0].equals("F")) {
      Tabela t=reopenedTables.get(r[1]);
      Constraint k=t.getConstraints().stream().filter(v->v.getNome().equals(r[2])).findFirst().orElseThrow();
      String[] cols=(r[0].equals("F")?r[3]:r[4]).split(",");
      var actual=r[0].equals("F")?k.getCamposDeDestino():k.getCamposDeOrigem();
      if(cols.length!=actual.size())throw new IllegalStateException("Key length mismatch: "+r[2]);
      for(int i=0;i<cols.length;i++)if(!cols[i].equals(actual.get(i).getTexto()))throw new IllegalStateException("Key column mismatch: "+r[2]);
      if(r[0].equals("F")) {
        String[] refs=r[5].split(",");
        for(int i=0;i<refs.length;i++)if(!refs[i].equals(k.getCamposDeOrigem().get(i).getTexto()) || !r[4].equals(k.getCamposDeOrigem().get(i).getTabela().getTexto()))throw new IllegalStateException("Referenced key mismatch: "+r[2]);
      }
    }
    for(FormaElementar f:reopened.getListaDeItens())if(f instanceof Tabela t)for(Campo c:t.getCampos())if(c.isUnique())throw new IllegalStateException("UNIQUE individual indevido: "+c.getTexto());
    StringBuilder cards=new StringBuilder();for(FormaElementar f:reopened.getListaDeItens())if(f instanceof LogicoLinha l)cards.append(l.getCardA().CardToString()).append(" / ").append(l.getCardB().CardToString()).append("\n");
    Files.writeString(Path.of(args[1]+"-cardinalidades.txt"),cards.toString());
    render(reopened,Path.of(args[1]+".png"));
    Files.writeString(Path.of(args[1]+"-verificacao.txt"),"brModelo oficial 3.3.2 — round-trip pelo Diagrama.LoadFromFile aprovado.\nTabelas representadas: "+tableCount+" (inclui auth.users externo).\nColunas: "+columnCount+". FKs: "+fkCount+".\nNomes/tipos/nulabilidade e colunas de PK/UNIQUE/FK comparados após reabertura com o catálogo.\nPNG de alta resolução (escala 3), renderizado pelo próprio brModelo.\n",StandardCharsets.UTF_8);
    System.out.println("Native round-trip OK: "+tableCount+" tables, "+columnCount+" columns, "+fkCount+" FKs");System.exit(0);
  }
}
