import express from 'express';
import path from 'path';

interface ServerOptions {
  port: number;
  env: string;
  router: express.Router;
  public_path?: string;
}

export class Server {

  private app = express();
  private readonly port: number;
  private readonly env: string;
  private readonly router: express.Router;
  private readonly publicPath: string;
  private serverListener?: any;

  constructor(options: ServerOptions) {
    const { port, router, env, public_path = 'public' } = options;
    this.port = port;
    this.env = env;
    this.router = router;
    this.publicPath = public_path;
  }

  public get appForTest() {
    return this.app;
  } 
  
  async start() {

    //* Middlewares
    this.app.use(express.json());                           // Per a application/json
    this.app.use(express.urlencoded({ extended: true }));   // Per a x-www-form-urlencoded

    //* Public Folder
    this.app.use(express.static(this.publicPath));

    //* Routes
    this.app.use(this.router);


    this.app.get('*', (req, res) => {
      const indexPath = path.join( __dirname + `../../../${ this.publicPath }/index.html` );
      res.sendFile(indexPath);
    });
    

    this.serverListener = this.app.listen(this.port, () => {
      console.log(`Server running in ${this.env} mode on port ${ this.port }`);
    });

  }

  async stop() {
    this.serverListener?.close();
    console.log('Server stopped');
  }

}